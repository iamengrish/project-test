import { useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { Link } from "react-router-dom";

export default function SignUp() {

  
  
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirm: "",
    accept: false,
  });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const validate = () => {
    if (!form.fullName.trim()) return "กรุณากรอกชื่อ-นามสกุล";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return "อีเมลไม่ถูกต้อง";
    if (form.password.length < 6) return "รหัสผ่านต้องอย่างน้อย 6 ตัวอักษร";
    if (form.password !== form.confirm) return "รหัสผ่านยืนยันไม่ตรงกัน";
    if (!form.accept) return "กรุณายอมรับเงื่อนไขการใช้งาน";
    return null;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg(null);

    const err = validate();
    if (err) return setMsg({ type: "error", text: err });

    try {
      setLoading(true);

      // สมัครกับ Supabase
      const { error } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: { full_name: form.fullName },                // metadata
          emailRedirectTo: window.location.origin,           // กลับมาหน้าเดิมหลังยืนยันอีเมล
        },
      });

      if (error) throw error;

      setMsg({
        type: "success",
        text: "สมัครสำเร็จ! โปรดตรวจอีเมลเพื่อยืนยันบัญชี ก่อนเข้าสู่ระบบ",
      });
      setForm({
        fullName: "",
        email: "",
        password: "",
        confirm: "",
        accept: false,
      });
    } catch (e2) {
      console.error(e2);
      setMsg({ type: "error", text: e2.message || "เกิดข้อผิดพลาด" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg">
        <h1 className="text-2xl font-bold text-center mb-1">สมัครใช้งาน</h1>
        <p className="text-center text-gray-500 mb-6">สร้างบัญชีใหม่เพื่อเริ่มต้นใช้งาน</p>

        {msg && (
          <div className={`mb-4 rounded-md p-3 text-sm ${msg.type === "success"
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
            }`}
          >
            {msg.text}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">ชื่อ-นามสกุล</label>
            <input
              type="text"
              name="fullName"
              value={form.fullName}
              onChange={onChange}
              placeholder="เช่น ทงทวย คงควรคอย"
              className="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">อีเมล</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={onChange}
              placeholder="you@example.com"
              className="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">รหัสผ่าน</label>
            <div className="relative">
              <input
                type={showPwd ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={onChange}
                placeholder="อย่างน้อย 6 ตัวอักษร"
                className="w-full rounded-lg border px-3 py-2 pr-12 outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowPwd((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs px-2 py-1 border rounded-md"
              >
                {showPwd ? "ซ่อน" : "แสดง"}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">ยืนยันรหัสผ่าน</label>
            <input
              type={showPwd ? "text" : "password"}
              name="confirm"
              value={form.confirm}
              onChange={onChange}
              className="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="accept"
              checked={form.accept}
              onChange={onChange}
              className="size-4"
            />
            ฉันยอมรับ <Link to="/" className="text-blue-600 underline">ข้อตกลงการใช้งาน</Link>
          </label>
        
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 text-white font-semibold py-2 hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "กำลังสมัคร..." : "สมัครใช้งาน"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          มีบัญชีอยู่แล้ว? <Link to="/Login" className="text-blue-600 underline">เข้าสู่ระบบ</Link>
        </p>
      </div>
    </div>
  );
}
