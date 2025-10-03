import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import Card from "../components/Card";

const CourseList = () => {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    const fetchCourses = async () => {
      const { data, error } = await supabase
        .from("courses")
        .select("id, title, description, image_url");

      if (!error) setCourses(data || []);
    };
    fetchCourses();
  }, []);

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 px-4 my-10">
      {courses.map((c) => (
        <Card
          key={c.id}
          id={c.id}
          title={c.title}
          description={c.description}
          image_url={c.image_url}
        />
      ))}
    </div>
  );
};

export default CourseList;
