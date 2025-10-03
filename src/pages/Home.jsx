import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import Wo from "../assets/wo.svg";
import Card from "../components/Card";
import Introduction from "../components/Introduction";
import { supabase } from "../lib/supabaseClient"; // ✅ ต้องมีไฟล์นี้อยู่แล้ว

export default function Home() {
  return (
    <>
      {/* Hero */}
      <div className="grid grid-cols-1 md:grid-cols-2">
        {/* ซ้าย */}
        <div className="flex items-start justify-center py-16">
          <img src={Wo} alt="Pic" className="w-72 " />
        </div>
        {/* ขวา */}
        <div className="flex items-start py-16">
          <Introduction />
        </div>
      </div>

      {/* วิดเจ็ตหลัก: Continue + Announcements */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6 px-4">
        <div className="lg:col-span-2 space-y-6">
          <ContinueLearning />
          <DiscoverCourses />
        </div>
        <div className="lg:col-span-1">
          <AnnouncementFeed />
        </div>
      </div>

      {/* แกลเลอรีรูป (ของเดิม) */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 px-4 my-16">
      
      </div>

      {/* CTA */}
      <div className="flex justify-center items-center pb-16">
        <Link
          className="px-10 py-3 rounded-md text-bc border-2 border-bc hover:scale-[1.05] duration-200"
          to="/course-list"
        >
          Show all courses
        </Link>
      </div>

      {/* Learning Section (ของเดิม) */}
      <div className="flex flex-col items-center gap-4 pt-10 pb-20 px-8 md:px-0">
        <h1 className="md:text-4xl text-xl text-white">
          Learn anything, anytime, anywhere
        </h1>
        <p className="sm:text-sm text-white max-w-2xl text-center mb-5">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque vitae
          metus magna. Interdum et malesuada fames ac ante ipsum primis in
          faucibus. Quisque ac massa at magna pharetra gravida a id eros.
        </p>
        <div className="flex items-center gap-4">
          <Link
            className="px-10 py-3 rounded-md text-bc border-2 border-bc hover:scale-[1.05] duration-200"
            to="/login"
          >
            Get Started
          </Link>
          <Link className="flex items-center text-base gap-2 text-bc" to="/course-list">
            Learn more <ArrowRight />
          </Link>
        </div>
      </div>
    </>
  );
}

/* -------------------------------------------------------
   ContinueLearning: โชว์ “เรียนต่อ” จาก progress หรือ enrollments
   - พยายามหา course ล่าสุดที่ผู้ใช้เปิด/เรียนค้าง
   - ถ้าไม่มีข้อมูล จะโชว์ข้อความแนะนำ
------------------------------------------------------- */
function ContinueLearning() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1) พยายามหาจาก view/table 'progress' (สมมติคอลัมน์: course_id, course_title, last_lesson, updated_at)
      let { data, error } = await supabase
        .from("progress")
        .select("course_id, course_title, last_lesson, updated_at, cover_url")
        .order("updated_at", { ascending: false })
        .limit(4);

      // 2) ถ้าไม่มี progress ให้ fallback ไป enrollments + courses
      if (error || !data || data.length === 0) {
        const { data: enr, error: enrErr } = await supabase
          .from("enrollments")
          .select("course:courses(id,title,cover_url,updated_at)")
          .order("id", { ascending: false })
          .limit(4);

        if (!enrErr && enr) {
          data = enr
            .map((e) => e.course)
            .filter(Boolean)
            .map((c) => ({
              course_id: c.id,
              course_title: c.title,
              cover_url: c.cover_url,
              updated_at: c.updated_at,
              last_lesson: null,
            }));
        } else {
          data = [];
        }
      }

      setRows(data ?? []);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="rounded-2xl border p-5 bg-white/70">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-lg">เรียนต่อ</h3>
        <Link to="/my-courses" className="text-sm underline">
          ดูทั้งหมด
        </Link>
      </div>

      {loading ? (
        <SkeletonRow />
      ) : rows.length === 0 ? (
        <EmptyState
          title="ยังไม่มีคอร์สที่เรียนค้าง"
          action={<Link className="underline" to="/course-list">เลือกคอร์ส</Link>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rows.map((c) => (
            <Link
              key={c.course_id}
              to={`/course/${c.course_id}`}
              className="flex gap-3 rounded-xl border hover:shadow-sm p-3 bg-white"
            >
              <div className="w-20 h-16 rounded-md bg-gray-100 overflow-hidden">
                {c.cover_url ? (
                  <img
                    src={c.cover_url}
                    alt={c.course_title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                    No cover
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <div className="font-medium truncate">{c.course_title}</div>
                <div className="text-xs text-gray-500">
                  {c.last_lesson ? `บทล่าสุด: ${c.last_lesson}` : "เริ่มเรียนได้เลย"}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
      <div className="rounded-2xl border p-5 bg-white/70 "></div>
/* -------------------------------------------------------
   AnnouncementFeed: ประกาศล่าสุด
   - ตารางแนะนำ: announcements(title, body, published_at)
------------------------------------------------------- */
function AnnouncementFeed({ limit = 5 }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("announcements")
        .select("id,title,body,published_at")
        .lte("published_at", new Date().toISOString())
        .order("published_at", { ascending: false })
        .limit(limit);

      if (!error && data) setRows(data);
      else setRows([]);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, [limit]);

  return (
    <div className="rounded-2xl border p-5 bg-white/70">
      <h3 className="font-semibold text-lg mb-3">ประกาศล่าสุด</h3>
      {loading ? (
        <SkeletonList count={3} />
      ) : rows.length === 0 ? (
        <EmptyState title="ยังไม่มีประกาศ" />
      ) : (
        <ul className="space-y-3">
          {rows.map((a) => (
            <li key={a.id} className="p-3 rounded-lg hover:bg-gray-50 border">
              <div className="text-xs text-gray-500">
                {new Date(a.published_at).toLocaleString()}
              </div>
              <div className="font-medium">{a.title}</div>
              <p className="text-sm text-gray-600 line-clamp-2">{a.body}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* -------------------------------------------------------
   DiscoverCourses: คอร์สใหม่/แนะนำ (fallback ถ้าไม่มี progress)
   - ดึงจาก courses ตรงๆ
------------------------------------------------------- */
function DiscoverCourses() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("courses")
        .select("id,title,description,cover_url,created_at")
        .order("created_at", { ascending: false })
        .limit(4);

      if (!error && data) setRows(data);
      else setRows([]);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl border p-5 bg-white/70">
        <div className="font-semibold text-lg mb-3">คอร์สใหม่</div>
        <SkeletonGrid />
      </div>
    );
  }

  if (rows.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border p-5 bg-white/70">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-lg">คอร์สใหม่</h3>
        <Link to="/course-list" className="text-sm underline">
          ดูทั้งหมด
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {rows.map((c) => (
          <Link
            key={c.id}
            to={`/course/${c.id}`}
            className="rounded-xl border overflow-hidden hover:shadow-sm bg-white"
          >
            <div className="h-32 bg-gray-100">
              {c.cover_url ? (
                <img
                  src={c.cover_url}
                  alt={c.title}
                  className="w-full h-full object-cover"
                />
              ) : null}
            </div>
            <div className="p-3">
              <div className="font-medium line-clamp-1">{c.title}</div>
              <p className="text-sm text-gray-600 line-clamp-2">
                {c.description ?? "—"}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

/* ---------- UI helpers (Skeleton / Empty) ---------- */
function SkeletonRow() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {[...Array(2)].map((_, i) => (
        <div key={i} className="flex gap-3 rounded-xl border p-3 bg-white">
          <div className="w-20 h-16 rounded-md bg-gray-100 animate-pulse" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-100 rounded w-2/3 animate-pulse" />
            <div className="h-3 bg-gray-100 rounded w-1/3 animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}
function SkeletonList({ count = 3 }) {
  return (
    <ul className="space-y-3">
      {[...Array(count)].map((_, i) => (
        <li key={i} className="p-3 rounded-lg border bg-white">
          <div className="h-3 w-28 bg-gray-100 rounded mb-2 animate-pulse" />
          <div className="h-4 w-3/4 bg-gray-100 rounded mb-1 animate-pulse" />
          <div className="h-3 w-2/3 bg-gray-100 rounded animate-pulse" />
        </li>
      ))}
    </ul>
  );
}
function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {[...Array(2)].map((_, i) => (
        <div key={i} className="rounded-xl border overflow-hidden bg-white">
          <div className="h-32 bg-gray-100 animate-pulse" />
          <div className="p-3 space-y-2">
            <div className="h-4 w-2/3 bg-gray-100 rounded animate-pulse" />
            <div className="h-3 w-4/5 bg-gray-100 rounded animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}
function EmptyState({ title, action = null }) {
  return (
    <div className="rounded-xl border p-6 bg-white text-center">
      <div className="font-medium">{title}</div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
