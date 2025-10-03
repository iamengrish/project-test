// src/components/Form.jsx
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { faGoogle } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const Form = () => {
  const [me, setMe] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  // ✅ โหลด session ตอนเข้าเพจ
  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session?.user) {
        setMe(data.session.user);
        await fetchProfile(data.session.user.id);
      }
    })();

    const { data: sub } = supabase.auth.onAuthStateChange(
      async (_evt, session) => {
        if (session?.user) {
          setMe(session.user);
          await fetchProfile(session.user.id);
        } else {
          setMe(null);
          setProfile(null);
        }
      }
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  const fetchProfile = async (uid) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, avatar_url, role")
        .eq("id", uid)
        .single();
      if (!error && data) setProfile(data);
    } catch (e) {
      console.warn("profiles table not found (optional).", e?.message);
    }
  };

  // ✅ Login ผ่าน Google เท่านั้น
  const onGoogle = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) {
      toast.error(error.message);
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="bg-gray-400 px-36 py-20 rounded-xl">
        {/* วงกลม Pulse animation */}
        <div className="mx-20"><img src="wo.svg" alt="LOGO" /></div>
        {/* ข้อความ */}  
        <h1 className="text-5xl text-nav">Sign In</h1>
        <p className="text-xl text-nav pt-2">
          Learning About Safety Before Journey
        </p>

        <div className="w-96">
          <div className="flex flex-col mt-8 gap-y-4 text-base">
            <button
              type="button"
              disabled={loading}
              onClick={onGoogle}
              className="flex items-center justify-center gap-3 active:scale-[.98] 
              active:duration-75 hover:scale-[1.01] ease-in-out transition-all border-white border-2
               text-lg py-3 rounded-xl box-border text-white bg-black hover:bg-gray-600"
            >
              <FontAwesomeIcon icon={faGoogle} />
              {loading ? "Redirecting..." : "Sign In with Google"}
            </button>
            <div>
              <button>
                <Link to="/" className="text-white hover:text-title transition-colors border-collapse">
                  Back to Home
                </Link>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
      );
};

export default Form;
