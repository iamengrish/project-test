/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_ANON_KEY: string
  // เพิ่ม key อื่น ๆ ได้ที่นี่
  
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
