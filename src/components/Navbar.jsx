// Navbar.jsx
import { Ellipsis } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import Logo from "../assets/WaguriSleep.png";
import { NavbarMenu } from "../Data/data";
import ResponsiveMenu from "./ResponsiveMenu";
import SearchBox from "./SearchBox";

const Navbar = () => {
  const [open, setOpen] = useState(false);

  // 👇 state ผู้ใช้และ role
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("guest");
  const nav = useNavigate();

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user ?? null);

      if (user) {
        // ✅ ถ้า role อยู่ใน user_metadata
        const metaRole = user.user_metadata?.role;
        if (metaRole) {
          setRole(metaRole);
        } else {
          // ✅ หรือดึงจาก profiles
          const { data: profile } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .single();
          setRole(profile?.role || "user");
        }
      }
    };

    load();

    // subscribe เวลา login/logout
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // logout
  const onLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setRole("guest");
    nav("/");
  };

  // 👇 กรองเมนู: ไม่มี roles = ใครก็เห็น, มี roles = ต้อง match
  const visibleMenu = NavbarMenu.filter(
    (item) => !item.roles || item.roles.includes(role)
  );

  return (
    <>
      <nav className="bg-nav sticky top-0 z-50">
        <div className="container flex justify-between items-center py-5">
          {/* Logo */}
          <div>
            <img src="Lms.svg" alt="" className="w-12" />
          </div>

          {/* Menu Section */}
          <div className="hidden md:block">
            <ul className="flex items-center gap-6 text-title">
              {visibleMenu.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.link}
                    className="text-xl inline-block py-1 px-3 hover:text-2xl duration-300"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Search + Actions */}
          <div className="flex items-center gap-4">
            <SearchBox />

            {/* Mobile hamburger menu */}
            <button
              className="md:hidden text-xl text-title border-2 border-title hover:scale-[1.1] rounded-full p-2 duration-500"
              onClick={() => setOpen(!open)}
            >
              <Ellipsis />
            </button>

            {/* Login / Logout Button */}
            {user ? (
              <button
                onClick={onLogout}
                className="text-base text-title hover:scale-[1.1] rounded-md border-2 border-title duration-500 px-6 py-2 hidden md:block"
              >
                Logout
              </button>
            ) : (
              <a href="/Login">
                <button className="text-base text-title hover:scale-[1.1] rounded-md border-2 border-title duration-500 px-6 py-2 hidden md:block">
                  Login
                </button>
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile Sidebar */}
      <ResponsiveMenu open={open} setOpen={setOpen} />
    </>
  );
};

export default Navbar;
