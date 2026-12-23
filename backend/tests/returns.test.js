// Run with node --test tests/returns.test.js. Requires a local mongod binary.
// A fresh database and a mail stub keep all fixtures isolated from the store.
const test = require("node:test");
const assert = require("node:assert/strict");
const {spawn} = require("node:child_process");
const {mkdtemp,rm} = require("node:fs/promises");
const {tmpdir} = require("node:os");
const {join} = require("node:path");
const {once} = require("node:events");
const {randomBytes} = require("node:crypto");
const express = require("express");
const mongoose = require("mongoose");
const sharp = require("sharp");
const jwt = require("jsonwebtoken");
const Order = require("../models/Order");
const User = require("../models/User");
const ReturnRequest = require("../models/ReturnRequest");
const {trackingHash} = require("../utils/receipts");

test("return submission, private evidence, review, tracking and notifications", async t=>{
  const dir = await mkdtemp(join(tmpdir(),"shop-return-test-"));
  const app = express();
  const server = app.listen(0,"127.0.0.1");
  await once(server,"listening");
  const base = "http://127.0.0.1:"+server.address().port;
  const probe = require("node:net").createServer().listen(0,"127.0.0.1");
  await once(probe,"listening");
  const port = probe.address().port;
  await new Promise(resolve=>probe.close(resolve));
  const db = spawn("mongod",["--dbpath",dir,"--port",String(port),"--bind_ip","127.0.0.1","--logpath",join(dir,"mongo.log")]);
  t.after(async()=>{
    server.close();
    await mongoose.disconnect();
    if (db.pid && db.exitCode===null) {
      const closed = once(db,"close");
      db.kill();
      await closed;
    }
    await rm(dir,{recursive:true,force:true});
  });
  await once(db,"spawn");
  await mongoose.connect("mongodb://127.0.0.1:"+port+"/returns_"+randomBytes(8).toString("hex"),{serverSelectionTimeoutMS:8000});
  await ReturnRequest.init();
  process.env.JWT_SECRET = randomBytes(32).toString("hex");
  process.env.ADMIN_EMAIL = "admin@example.test";
  const sent = [];
  let mailFailure = false;
  t.mock.method(require("nodemailer"),"createTransport",()=>({
    sendMail:async message=>{
      if(mailFailure) throw Object.assign(new Error("offline"),{code:"TEST_OFFLINE"});
      sent.push(message);
      return {accepted:[message.to]};
    }
  }));
  app.use(express.json());
  app.use("/api/returns",require("../routes/returnRoutes"));
  app.use("/api/orders",require("../routes/orderRoutes"));
  const actors = await User.insertMany(["admin","user","other"].map(name=>({
    name,role:name==="admin"?"admin":"user",email:name+"@example.test",password:"fixture-only"
  })));
  const [admin,buyer,other] = actors.map(u=>jwt.sign({id:u.id},process.env.JWT_SECRET));
  const receipt = randomBytes(32).toString("hex");
  const shippingAddress = {email:"buyer@example.test",fullName:"Buyer",phone:"03000000000",city:"Gojra",street:"Test"};
  const common = {shippingAddress,items:[],totalAmount:1,orderStatus:"Delivered"};
  const guest = await Order.create({...common,trackingHash:trackingHash(receipt)});
  const account = await Order.create({...common,user:actors[1]._id});
  const image = await sharp({create:{width:10,height:10,channels:3,background:"red"}}).png().toBuffer();
  const form = (email=shippingAddress.email,photo=image)=>{
    const body=new FormData();
    body.set("item","1 chair");
    body.set("issue","Damaged leg");
    body.set("email",email);
    body.set("tokens",JSON.stringify([receipt]));
    body.set("photos",new Blob([photo],{type:"image/png"}),"chair.png");
    return body;
  };
  async function call(path,method="GET",token,body) {
    const headers = {};
    if (token) headers.authorization="Bearer "+token;
    if (body && !(body instanceof FormData)) {
      body=JSON.stringify(body);
      headers["Content-Type"]="application/json";
    }
    return fetch(base+"/api/"+path,{method,headers,body});
  }
  const guestPath = "returns/guest/"+guest.id;
  const accountPath = "returns/account/"+account.id;
  assert.equal((await call(guestPath,"POST",null,form("wrong@example.test"))).status,403);
  assert.equal((await call(accountPath,"POST",other,form())).status,403);
  assert.equal((await call(accountPath,"POST",buyer,form(undefined,"invalid"))).status,400);
  const results = await Promise.all([1,2].map(()=>call(guestPath,"POST",null,form())));
  assert.deepEqual(results.map(r=>r.status).sort(),[201,409]);
  const saved = await results.find(r=>r.status===201).json();
  assert.equal(saved.emailSent,true);
  assert.equal(sent.length,2);
  assert.equal(sent[1].to,shippingAddress.email);
  const path = "returns/"+saved.id;
  const photo = path+"/photos/0";
  assert.equal((await call(photo)).status,401);
  assert.equal((await call(photo,"GET",buyer)).status,403);
  const evidence = await call(photo,"GET",admin);
  assert.equal(evidence.status,200);
  assert.equal(evidence.headers.get("content-type"),"image/jpeg");
  const list = await (await call("returns","GET",admin)).json();
  assert.equal(list.requests[0].photos,undefined);
  assert.equal(list.requests[0].photoCount,1);
  const decision = {status:"Approved",response:"Please arrange pickup."};
  assert.equal((await call(path,"PATCH",buyer,decision)).status,403);
  assert.equal((await call(path,"PATCH",admin,decision)).status,200);
  assert.equal((await call(path,"PATCH",admin,decision)).status,409);
  assert.equal(sent.length,4);
  assert.match(sent[3].text,/arrange pickup/);
  const [tracked] = await (await call("orders/guest-status","POST",null,{tokens:[receipt]})).json();
  assert.equal(tracked.returns[0].status,"Approved");
  assert.equal(tracked.returns[0].issue,undefined);
  assert.equal(tracked.shippingAddress,undefined);
  mailFailure=true;
  const registered = await (await call(accountPath,"POST",buyer,form())).json();
  assert.equal(registered.emailSent,false);
  assert.equal((await call("returns/"+registered.id,"PATCH",admin,{status:"Rejected",response:"Please contact support."})).status,200);
  const [mine] = await (await call("orders/my","GET",buyer)).json();
  assert.equal(mine.returns[0].status,"Rejected");
  assert.equal((await (await call("returns/pending","GET",admin)).json()).count,0);
});
