import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import toast from "react-hot-toast";

const CoursePage = () => {
  const { id } = useParams(); // ดึง course id จาก URL
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]); // ✅ state บทเรียน
  const [openIndex, setOpenIndex] = useState(null); // ✅ toggle ทีละ section
  const [loading, setLoading] = useState(true);

  // โหลด course และ lessons
  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: cData, error: cErr } = await supabase
          .from("courses")
          .select("*")
          .eq("id", id)
          .single();

        if (cErr) throw cErr;
        setCourse(cData);

        const { data: lData, error: lErr } = await supabase
          .from("course_lessons")
          .select("*")
          .eq("course_id", id)
          .order("order_no", { ascending: true });

        if (lErr) throw lErr;
        setLessons(lData || []);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // ลงทะเบียนเรียน
  const onEnroll = async () => {
    const { data: session } = await supabase.auth.getSession();
    const user = session?.session?.user;
    if (!user) return toast.error("กรุณา Login ก่อน");

    const { error } = await supabase.from("enrollments").insert({
      user_id: user.id,
      course_id: id,
    });

    if (error) toast.error(error.message);
    else toast.success("Enroll สำเร็จ!");
  };

  if (loading) return <p className="text-center text-white">Loading...</p>;
  if (!course) return <p className="text-center text-red-500">Course not found</p>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 max-w-6xl mx-auto gap-12 my-5">
      {/* ซ้าย */}
      <div className="max-w-xl">
        <h1 className="text-5xl text-bc">{course.title}</h1>
        <p className="text-bc pt-2">{course.subtitle ?? "Course Overview"}</p>
        <p className="text-gray-200">{course.description}</p>
        <p className="text-bc pt-2">Course by {course.instructor ?? "Unknown"}</p>

        <div className="pt-8">
          <span className="text-xl text-bc">Course Structor</span>
          <div className="my-3 space-y-3">
            {lessons.map((ls, idx) => (
              <div key={ls.id} className="text-bc border-2 border-bc rounded-lg">
                <div
                  className="flex items-center justify-between w-full px-4 py-3 cursor-pointer"
                  onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                >
                  <div className="flex items-center gap-2">
                    <ChevronDown
                      className={`transition-transform duration-300 ease-in-out ${
                        openIndex === idx ? "rotate-180" : ""
                      }`}
                    />
                    <p>{ls.title}</p>
                  </div>
                  <p>{ls.duration_minutes} min</p>
                </div>

                <AnimatePresence>
                  {openIndex === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-3 text-sm space-y-2">
                        <p>Section: {ls.section || "ไม่ระบุ"}</p>
                        {ls.video_url && (
                          <video
                            src={ls.video_url}
                            controls
                            className="mt-2 w-full rounded"
                          />
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ขวา */}
      <div className="max-w-3xl">
        <div className="rounded-xl bg-title border-nav border overflow-hidden">
          <img
            src={course.image_url ?? "https://placehold.co/600x400"}
            alt={course.title}
            className="w-full h-68 object-cover"
          />
          <div className="p-3 ">
            <h3 className="text-bc">{course.title}</h3>
            <div className="flex items-center justify-between my-2">
              <p className="text-secondary">{course.instructor ?? "Unknown"}</p>
              <button
                onClick={onEnroll}
                className="bg-bc text-title px-10 py-2 rounded-lg hover:scale-105 duration-300"
              >
                Enroll Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoursePage;
