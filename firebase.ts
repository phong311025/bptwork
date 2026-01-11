import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

/**
 * HƯỚNG DẪN CẤU HÌNH FIREBASE:
 * 1. Đăng nhập vào https://console.firebase.google.com/
 * 2. Tạo dự án và lấy firebaseConfig.
 * 3. Đảm bảo đã bật 'Cloud Firestore' trong menu Build.
 * 4. Thiết lập Rules cho phép đọc/ghi (ví dụ: allow read, write: if true;).
 */
const firebaseConfig = {
  apiKey: "AIzaSyC2dId-zrhM1YUpuPw4sjFsnOGXI5L4ShU", // Thay thế bằng API Key của bạn
  authDomain: "bptwork.firebaseapp.com",
  projectId: "bptwork", // Thay thế bằng Project ID của bạn
  storageBucket: "bptwork.firebasestorage.app",
  messagingSenderId: "289727465882",
  appId: "1:289727465882:web:07df4ccdeeaf2bacc49223"
};

// Khởi tạo Firebase
// Fix: Use the standard modular initializeApp function from firebase/app
const app = initializeApp(firebaseConfig);

// Khởi tạo Firestore và export để các component khác có thể sử dụng
export const db = getFirestore(app);

// Kiểm tra xem người dùng đã điền thông tin cấu hình thực tế chưa
export const isConfigured = firebaseConfig.projectId !== "bptwork" && firebaseConfig.apiKey !== "AIzaSyC2dId-zrhM1YUpuPw4sjFsnOGXI5L4ShU";