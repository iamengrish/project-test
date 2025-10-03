import { BrowserRouter as Router, Routes, Route, Outlet } from "react-router-dom";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import ScrollToTop from "./components/ScrollToTop";
import Contact from "./pages/Contact";
import CourseList from "./pages/CourseList";
import CoursePage from "./pages/CoursePage";
import Home from "./pages/Home";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import SignUp from "./components/Signup";
import { Toaster } from "react-hot-toast";
import Admin from "./components/Admin";


const LayoutWithNavbarAndFooter = () => (
  <div className="flex flex-col min-h-screen">
    <Navbar />
    <main className="flex-grow">
      <Outlet /> {/* ✅ เนื้อหาของ Route ลูกจะถูก render ตรงนี้ */}
    </main>
    <Footer />
  </div>
);


const App = () => {
  return (
    <>
      <Router>
        <ScrollToTop />
        <Routes>
          {/* Layout มี Navbar + Footer */}
          <Route element={<LayoutWithNavbarAndFooter />}>
            <Route path="/" element={<Home />} />
            <Route path="/course-list" element={<CourseList />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/course" element={<CoursePage />} />
            <Route path="/Admin" element={<Admin />} />
            
          </Route>
         <Route element={<LayoutWithNavbarAndFooter />}></Route>

          {/* Layout ไม่มี Navbar/Footer */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
              
          {/* 404 */}
          <Route path="*" element={<NotFound />} />
          <Route element={<LayoutWithNavbarAndFooter />}>
  {/* ...อันอื่น */}
            <Route path="/course/:id" element={<CoursePage />} />
            </Route>

        </Routes>
      </Router>

      {/* ✅ Toast แจ้งเตือนใช้ได้ทุกหน้า */}
      <Toaster position="top-center" />
    </>
  );
};

export default App;
