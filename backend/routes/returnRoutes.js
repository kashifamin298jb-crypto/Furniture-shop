const router = require("express").Router();
const multer = require("multer");
const sharp = require("sharp");
const Order = require("../models/Order");
const ReturnRequest = require("../models/ReturnRequest");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");
const { guestFilter } = require("../utils/receipts");
const { sendReturnEmails } = require("../utils/sendOrderEmail");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { files: 3, fileSize: 1024 * 1024, fields: 5, fieldSize: 4096 },
}).array("photos", 3);

router.use((req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});

const validId = value => /^[0-9a-f]{24}$/i.test(value);
const clean = value => typeof value === "string" ? value.trim() : "";

async function notify(request, order, key) {
  const result = await sendReturnEmails(request, order);
  // The request is already committed. A mail failure must not trigger a second submission.
  await ReturnRequest.updateOne({_id: request._id}, {$set: {[key]: result}})
    .catch(() => console.error("Could not record return email status", request._id));
  return result;
}

function receive(req, res, next) {
  upload(req, res, error => {
    if (error) return res.status(400).json({error:"Check the form and attach at most three photos, each up to 1 MB after compression."});
    next();
  });
}

async function submit(req, res) {
  const item = clean(req.body?.item);
  const issue = clean(req.body?.issue);
  if (!validId(req.params.orderId) || !item || item.length > 120 || !issue || issue.length > 1000) {
    return res.status(400).json({error:"Choose an order and describe the item and the problem."});
  }
  let filter;
  if (req.user) filter = { user: req.user._id };
  else {
    try { filter = guestFilter(JSON.parse(req.body.tokens)); } catch { filter = null; }
  }
  const order = filter && await Order.findOne({_id:req.params.orderId, ...filter});
  const email = clean(order?.shippingAddress?.email || order?.guestEmail).toLowerCase();
  if (!order || (!req.user && (!email || clean(req.body.email).toLowerCase() !== email))) {
    return res.status(403).json({error:"Unable to verify this order. Check your account or guest receipt and checkout email."});
  }
  if (order.orderStatus === "Cancelled") return res.status(409).json({error:"For cancelled orders, please contact the shop."});
  const photos = [];
  try {
    for (const file of req.files || []) {
      const image = sharp(file.buffer, {limitInputPixels: 20000000});
      const {format} = await image.metadata();
      if (!["png","jpeg","webp"].includes(format)) throw new Error("Unsupported photo");
      photos.push(await image.rotate().resize(1500,1500,{fit:"inside",withoutEnlargement:true})
        .jpeg({quality:82}).toBuffer());
    }
  } catch {
    return res.status(400).json({error:"Please use valid JPG, PNG or WebP photos."});
  }
  let request;
  try {
    request = await ReturnRequest.create({order:order._id, item, issue, photos, photoCount: photos.length});
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({error:"A return is already pending for this order. Check Track Order."});
    throw error;
  }
  const mail = await notify(request, order, "submittedMail");
  res.status(201).json({id:request._id, status:request.status, emailSent:mail.customer});
}

router.post("/guest/:orderId", receive, submit);
router.post("/account/:orderId", protect, receive, submit);

router.use(protect, adminOnly);

router.get("/pending", async (req,res) => {
  res.json({count:await ReturnRequest.countDocuments({status:"Pending"})});
});

router.get("/", async (req,res) => {
  const status = req.query.status;
  if (status && !["Pending","Approved","Rejected"].includes(status)) return res.sendStatus(400);
  const filter = status ? {status} : {};
  const page = Math.max(1,parseInt(req.query.page,10) || 1);
  const [requests,total] = await Promise.all([
    ReturnRequest.find(filter).sort({createdAt:-1,_id:-1}).skip((page-1)*10).limit(10)
      .populate("order","shippingAddress guestEmail guestPhone orderStatus items.name items.quantity").lean(),
    ReturnRequest.countDocuments(filter),
  ]);
  res.json({requests,total});
});

router.get("/:id/photos/:index", async (req,res) => {
  if (!validId(req.params.id) || !/^[0-2]$/.test(req.params.index)) return res.sendStatus(404);
  const request = await ReturnRequest.findById(req.params.id).select("photos");
  const photo = request?.photos[Number(req.params.index)];
  if (!photo) return res.sendStatus(404);
  res.set("X-Content-Type-Options","nosniff").type("image/jpeg").send(Buffer.from(photo));
});

router.patch("/:id", async (req,res) => {
  const status = req.body?.status;
  const response = clean(req.body?.response);
  if (!validId(req.params.id) || !["Approved","Rejected"].includes(status) || !response || response.length > 600) {
    return res.status(400).json({error:"Choose a decision and include a message for the customer."});
  }
  const request = await ReturnRequest.findOneAndUpdate(
    {_id:req.params.id, status:"Pending"},
    {$set:{status,response,reviewedAt:new Date(),reviewedBy:req.user._id}},
    {returnDocument:"after",runValidators:true}
  ).populate("order","shippingAddress.email guestEmail");
  if (!request) return res.status(409).json({error:"This request is missing or has already been reviewed. Refresh the list."});
  const mail = await notify(request,request.order,"decisionMail");
  res.json({status,mail});
});

router.use((error,req,res,next) => {
  if (res.headersSent) return next(error);
  console.error("Return request failed",error.name,error.code);
  res.status(500).json({error:"Could not complete the request. Check its status before trying again."});
});
module.exports = router;
