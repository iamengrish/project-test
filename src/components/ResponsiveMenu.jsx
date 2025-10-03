import { AnimatePresence, motion } from "motion/react";
import { Link } from "react-router-dom";

const ResponsiveMenu = ({ open, setOpen }) => {
  return (
    <AnimatePresence mode="wait">
      {open && (
        <motion.div
          initial={{ opacity: 0, y:-100 }}
          animate={{ opacity: 1, y:0}}
          exit={{ opacity: 0, y:-100}}
          className="absolute top-20 left-0 w-full h-screen z-20"
        >
          <div className="text-bs font-semibold uppercase bg-nav text-gray-100 py-10 m-6 rounded-xl">
            <ul className="flex flex-col justify-center items-center gap-7">
              <li>
                <Link to="/"
                className="hover:text-xl duration-500"
                onClick={()=> setOpen(false)}
                >
                  Home
                </Link>
              </li>
              <li>
                <Link to="/course-list"
                className="hover:text-xl duration-500"
                onClick={()=> setOpen(false)}
                >
                  Course
                </Link>
              </li>
              <li>
                <Link to="/contact"
                className="hover:text-xl duration-500"
                onClick={()=> setOpen(false)}
                >
                  Contact
                </Link>
              </li>
               <li>
                <Link to="/Admin"
                  className="hover:text-xl duration-500"
                  onClick={() => setOpen(false)}
                >
                  Admin
                </Link>
              </li>
            </ul>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ResponsiveMenu;
