// src/pages/AdminCourses.jsx
import { useState } from "react";
import { supabase } from "../lib/supabaseClient";
import toast from "react-hot-toast";

export default function AdminCourses() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    image_url: "",
    video_url: "",
    instructor: "",   // ✅ เพิ่มช่องผู้สอน
  });

  const [lessons, setLessons] = useState([
    { section: "", title: "", duration_minutes: 0, order_no: 1, video_url: "" },
  ]);

  const [imgFile, setImgFile] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const updateLesson = (idx, key, val) => {
    setLessons((arr) => arr.map((it, i) => (i === idx ? { ...it, [key]: val } : it)));
  };

  const addLesson = () => {
    setLessons((arr) => [
      ...arr,
      { section: "", title: "", duration_minutes: 0, order_no: arr.length + 1, video_url: "" },
    ]);
  };

  const removeLesson = (idx) => {
    setLessons((arr) => arr.filter((_, i) => i !== idx));
  };

  const validate = () => {
    if (!form.title.trim()) return "กรุณาใส่ชื่อคอร์ส";
    if (!form.description.trim()) return "กรุณาใส่คำอธิบาย";
    return null;
  };

  // อัปโหลดไป Storage แล้วคืน public URL (เริ่มจาก public bucket ให้ทดสอบง่าย)
  const uploadToBucket = async (bucket, file, prefix) => {
    const parts = file.name.split(".");
    const ext = parts[parts.length - 1];
    const key = `${prefix}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from(bucket).upload(key, file, { upsert: true });
    if (error) throw error;
    const { data } = supabase.storage.from(bucket).getPublicUrl(key);
    return data.publicUrl;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const v = validate();
    if (v) return toast.error(v);

    try {
      setLoading(true);

      // ✅ ต้องมีผู้ใช้ล็อกอินก่อน
      const { data: authData } = await supabase.auth.getUser();
      const user = authData?.user;
      if (!user) {
        toast.error("กรุณาเข้าสู่ระบบก่อนบันทึกคอร์ส");
        return;
      }

      // อัปโหลดไฟล์ถ้ามี
      let imageUrl = form.image_url?.trim() || "";
      let videoUrl = form.video_url?.trim() || "";

      if (imgFile) imageUrl = await uploadToBucket("course-images", imgFile, "images");
      if (videoFile) videoUrl = await uploadToBucket("course-videos", videoFile, "videos");

      // ใส่ created_by ให้ตรงกับ RLS policy
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        created_by: user.id,
        image_url: imageUrl || null,
        video_url: videoUrl || null,
        instructor: form.instructor?.trim() || null,  // ✅ เซฟผู้สอน
      };

      const { data: insCourse, error: insErr } = await supabase
        .from("courses")
        .insert([payload])
        .select("id")
        .single();

      if (insErr) throw insErr;
      const courseId = insCourse.id;

      // ใส่บทเรียน (โยงสิทธิ์ผ่านคอร์สแม่)
      const rows = lessons
        .filter((l) => (l.title || "").trim())
        .map((l, idx) => ({
          course_id: courseId,
          section: l.section || null,
          title: l.title.trim(),
          duration_minutes: Number(l.duration_minutes || 0),
          order_no: l.order_no || idx + 1,
          video_url: (l.video_url || "").trim() || null,
        }));

      if (rows.length) {
        const { error: leErr } = await supabase
          .from("course_lessons")
          .insert(rows)
          .select();
        if (leErr) throw leErr;
      }

      toast.success("เพิ่มคอร์สพร้อมอัปโหลดไฟล์สำเร็จ!");
      // reset ฟอร์ม
      setForm({ title: "", description: "", image_url: "", video_url: "", instructor: "" });
      setLessons([{ section: "", title: "", duration_minutes: 0, order_no: 1, video_url: "" }]);
      setImgFile(null);
      setVideoFile(null);
    } catch (err) {
      console.error(err);
      toast.error(err?.message || "บันทึกไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-lg max-w-4xl mx-auto my-10">
      <h1 className="text-3xl md:text-4xl font-bold text-title">Add New Course</h1>
      <p className="text-gray mt-2">ฟอร์มกรอกข้อมูล การเรียน</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-5">
        {/* ข้อมูลคอร์ส */}
        <div>
          <label className="block text-title mb-1">ชื่อคอร์ส</label>
          <input
            name="title"
            value={form.title}
            onChange={onChange}
            placeholder="Name of the course"
            className="w-full rounded-lg border px-3 py-2 bg-transparent text-title"
          />
        </div>

        <div>
          <label className="block text-title mb-1">คำอธิบาย</label>
          <textarea
            name="description"
            value={form.description}
            onChange={onChange}
            rows={4}
            className="w-full rounded-lg border px-3 py-2 bg-transparent text-title"
            placeholder="รายละเอียดคอร์สนี้…"
          />
        </div>

        
        {/* ผู้สอน */}
        <div>
          <label className="block text-title mb-1">ผู้สอน (Instructor)</label>
          <input
            name="instructor"
            value={form.instructor}
            onChange={onChange}
            placeholder="เช่น Bright, GreatStack, …"
            className="w-full rounded-lg border px-3 py-2 bg-transparent text-title"
          />
        </div>

        {/* อัปโหลดรูป + ใส่ URL ได้ */}
        <div>
          <label className="block text-title mb-1">รูปภาพ (อัปโหลดหรือวาง URL)</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImgFile(e.target.files?.[0] || null)}
            className="w-full rounded-lg border px-3 py-2 bg-transparent text-title"
          />
          <input
            name="image_url"
            value={form.image_url}
            onChange={onChange}
            placeholder="หรือวาง https://…"
            className="mt-2 w-full rounded-lg border px-3 py-2 bg-transparent text-title"
          />
        </div>

        {/* อัปโหลดวิดีโอ + ใส่ URL ได้ */}
        <div>
          <label className="block text-title mb-1">วิดีโอ (อัปโหลดหรือวาง URL)</label>
          <input
            type="file"
            accept="video/*"
            onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
            className="w-full rounded-lg border px-3 py-2 bg-transparent text-title"
          />
          <input
            name="video_url"
            value={form.video_url}
            onChange={onChange}
            placeholder="หรือวาง https://…mp4"
            className="mt-2 w-full rounded-lg border px-3 py-2 bg-transparent text-title"
          />
        </div>

        {/* บทเรียน */}
        <div className="pt-6 border-t border-nav">
          <h2 className="text-lg font-semibold text-title mb-3">บทเรียน (Lessons)</h2>
          <div className="space-y-3">
              {lessons.map((ls, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
           
                <input
  className="col-span-4 rounded border px-2 py-1"
  placeholder="ชื่อบทเรียน"
  value={ls.title ?? ""}
  onChange={(e) => updateLesson(idx, "title", e.target.value)}
/>

{/* Section (จะใช้ input หรือ dropdown ก็ได้) */}
<input
  className="col-span-2 rounded border px-2 py-1"
  placeholder="หัวข้อย่อย"
  value={ls.section ?? ""}
  onChange={(e) => updateLesson(idx, "section", e.target.value)}
/>

<input
  type="text"
  className="col-span-1 rounded border px-2 py-1"
  placeholder="Hour"
  onChange={(e) =>
    updateLesson(idx, "duration_hours", Number(e.target.value || 0))
           }
        />

              <input
                  type="text"
                   className="col-span-1 rounded border px-2 py-1"
                   placeholder="Min"
                   onChange={(e) =>
     updateLesson(idx, "duration_minutes", Number(e.target.value || 0))
           }
        />

        <input
                  type="text"
                   className="col-span-1 rounded border px-2 py-1"
                   placeholder="Sec"
                   onChange={(e) =>
     updateLesson(idx, "duration_minutes", Number(e.target.value || 0))
           }
        />
                <button
                  type="button"
                  onClick={() => removeLesson(idx)}
                  className="col-span-1 text-red-500 text-sm"
                >
                  ลบ
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addLesson}
            className="mt-3 rounded bg-bc text-title px-3 py-1"
          >
            + Add lesson
          </button>
        </div>

        <div className="pt-4">
          <a href="/">
            <button
              type="button"
              className="rounded-lg px-5 py-2 bg-white text-gray hover:opacity-90 disabled:opacity-60 mr-3"
            >
              กลับหน้าหลัก
            </button>
          </a>
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg px-5 py-2 bg-title text-bc hover:opacity-90 disabled:opacity-60 "
          >
            {loading ? "กำลังบันทึก..." : "บันทึกคอร์ส"}
          </button>
        </div>
      </form>
    </div>
  );
}
