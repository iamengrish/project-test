/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      container: {
        center: true,
        padding: {
          bs: "1rem",
          sm: "2rem",
        }
      },
      colors: {
        title: "#000000",
        primary: "#141414", // ม่วงพาสเทล
        secondary: "#D3D3D3",
        bc: "#F5F5F5",   // พื้นหลังม่วงจาง
        nav: "#FFFFFF",    // ม่วงสด navbar
      },
      fontFamily: {
        Kanit: ["Kanit", "sans-serif"],
      },
    },
  },
  plugins: [],
}
