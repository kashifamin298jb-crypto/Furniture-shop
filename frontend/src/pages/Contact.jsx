import { useState, useRef } from "react";
import api from "../api/axios";
import { showToast } from "../components/Toast";

export default function Contact() {
  const success = useRef(null);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.post("/contact", form);
      success.current.showModal();
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      showToast(err.response?.data?.error || "Message send nahi hua", "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-cream min-h-screen">
      <dialog ref={success} aria-labelledby="sent" className="m-auto max-w-sm rounded-3xl p-8 text-center shadow-xl backdrop:bg-black/50">
        <div className="mx-auto size-16 rounded-full bg-emerald-100 text-emerald-800 text-3xl grid place-items-center">✓</div>
        <h2 id="sent" className="font-heading text-3xl my-4">Shukriya!</h2>
        <p>Aap ka message forward ho gaya hai. Hamari team bohat jald aap se rabta karegi.</p>
        <form method="dialog"><button className="mt-6 rounded-full px-8 py-3 bg-primary text-white">Theek hai</button></form>
      </dialog>
      <section className="bg-primary text-white py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-accent uppercase tracking-widest text-sm mb-4">Get in Touch</p>
          <h1 className="font-heading text-4xl md:text-5xl mb-4">Contact Us</h1>
          <p className="text-gray-300">Hum aap ki madad ke liye hazir hain.</p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-10">
            {/* Form */}
            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <h2 className="font-heading text-2xl mb-6">Send a Message</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Message</label>
                  <textarea
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-accent"
                  />
                </div>
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full bg-primary text-white py-3 rounded-full font-medium hover:bg-primary-light transition disabled:opacity-50"
                >
                  {sending ? "Sending..." : "Send Message"}
                </button>
              </form>
            </div>

            {/* Info */}
            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="font-heading text-xl mb-2">📍 Address</h3>
                <p className="text-gray-600">Gojra, Toba Tek Singh, Pakistan</p>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="font-heading text-xl mb-2">📞 Phone</h3>
                <p className="text-gray-600">0307 5403101</p>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="font-heading text-xl mb-2">✉️ Email</h3>
                <p className="text-gray-600">kashifamin298jc@gmail.com</p>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="font-heading text-xl mb-2">🕒 Hours</h3>
                <p className="text-gray-600">Mon - Sat: 10am - 8pm</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}