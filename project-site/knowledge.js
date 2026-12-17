(function (root) {
  "use strict";

  const PROJECT_KNOWLEDGE = {
    project: {
      name: "Smart Home AI",
      subtitle: "Giám sát điện năng và điều khiển nhà thông minh dùng PLC S7-1200",
      summary:
        "Đồ án xây dựng kiến trúc đọc dữ liệu MFM384 qua PLC Siemens S7-1200 CPU 1215C và Smart Home Server API. Phần mềm đã có; đường dữ liệu phần cứng vẫn chờ kiểm chứng.",
    },
    metrics: [
      { label: "Điện áp (V)", value: "V", note: "Tag đo có thể là V1N trên MFM384/PLC" },
      { label: "Dòng điện (I)", value: "I", note: "Giá trị dòng điện hiển thị theo đơn vị A" },
      { label: "Công suất (P)", value: "kW", note: "Công suất tức thời tại thời điểm đọc" },
      { label: "Điện năng (E)", value: "kWh", note: "Tổng điện năng tiêu thụ theo thời gian" },
      { label: "Quota", value: "% hạn mức", note: "Cảnh báo theo điện năng tích lũy; không tự cắt tải" },
      { label: "Forecast", value: "Xu hướng", note: "Ước lượng từ dữ liệu lịch sử" },
    ],
    workflow: [
      {
        title: "MFM384 Power Meter",
        text: "Đo điện áp, dòng điện, công suất và điện năng tiêu thụ của hệ thống điện dân dụng.",
      },
      {
        title: "RS485 / Modbus RTU",
        text: "Kênh dự kiến để MFM384 truyền dữ liệu đo về PLC; chưa có raw log phần cứng xác minh trên website.",
      },
      {
        title: "PLC S7-1200 CPU 1215C",
        text: "Lớp điều khiển dự kiến xử lý tag/Data Block; chức năng write và phản hồi vật lý vẫn cần thí nghiệm.",
      },
      {
        title: "Smart Home Server API",
        text: "Backend Flask làm lớp trung gian cho app đọc dữ liệu, gửi lệnh, ghi log và gọi AI forecast.",
      },
      {
        title: "App / Website",
        text: "App hiển thị dashboard và điều khiển; website giới thiệu kiến trúc, tiến độ và chatbot dự án.",
      },
    ],
    faq: [
      {
        id: "project-overview",
        category: "Tổng quan",
        evidenceLevel: "software_verified",
        sourceLabel: "Tài liệu kiến trúc dự án",
        question: "Dự án này làm gì?",
        answer:
          "Dự án phát triển phần mềm giám sát năng lượng và kiến trúc điều khiển nhà thông minh. Luồng MFM384 - PLC - backend là mục tiêu tích hợp đang chờ bằng chứng phần cứng.",
        steps: [
          "Theo dõi công suất (kW), điện áp (V), dòng điện (A) và sản lượng điện tháng (kWh).",
          "Đặt hạn mức điện tháng và nhận cảnh báo sớm qua Telegram/Zalo khi chạm ngưỡng 80% hoặc 100%.",
          "Điều khiển thiết bị qua lớp bảo vệ trung gian Backend → PLC, có nhật ký kiểm toán.",
        ],
        sectionHref: "#overview",
        sectionLabel: "Xem các chỉ số chính",
        followUps: ["Cách dùng App?", "Hệ thống gồm những thành phần nào?", "Dự án đã hoàn thiện tới đâu?"],
        keywords: ["du an", "lam gi", "gioi thieu", "muc tieu", "smart home"],
      },
      {
        id: "system-components",
        category: "Kiến trúc",
        evidenceLevel: "software_verified",
        sourceLabel: "Kiến trúc 3 tầng HEMS",
        question: "Hệ thống gồm những thành phần nào?",
        answer:
          "Hệ thống gồm MFM384, PLC Siemens S7-1200 CPU 1215C, RS485/Modbus RTU, backend Flask, SQLite, app mobile, Forecast API và website giới thiệu.",
        sectionHref: "#gallery",
        sectionLabel: "Xem ảnh tủ điện & app",
        followUps: ["Dữ liệu đi từ MFM384 về app như thế nào?", "App có điều khiển PLC trực tiếp không?"],
        keywords: ["thanh phan", "he thong", "kien truc", "phan cung"],
      },
      {
        id: "plc-role",
        category: "Phần cứng",
        evidenceLevel: "hardware_pending",
        sourceLabel: "Thiết kế tủ điện & PLC",
        question: "PLC S7-1200 có vai trò gì?",
        answer:
          "Trong kiến trúc, PLC là lớp điều khiển tại hiện trường, lưu tag/Data Block và cung cấp phản hồi vật lý. Các chức năng này chưa được website trình bày là đã xác minh.",
        sectionHref: "#architecture",
        sectionLabel: "Xem luồng kiến trúc",
        followUps: ["Nút nhấn vật lý trên PLC có đồng bộ lên app không?", "MFM384 đo thông số nào?"],
        keywords: ["plc", "s7", "1200", "1215", "siemens"],
      },
      {
        id: "mfm384-metrics",
        category: "Đo lường",
        evidenceLevel: "hardware_pending",
        sourceLabel: "Đặc tả đồng hồ MFM384",
        question: "MFM384 đo thông số nào?",
        answer:
          "Phiên bản hiện tại tập trung vào các thông số chính: điện áp V, dòng điện I, công suất kW và điện năng kWh. Trong PLC/MFM384, tag có thể đặt tên như V1N, I1N, Total kW và Total kWh.",
        sectionHref: "#gallery",
        sectionLabel: "Xem ảnh đồng hồ MFM384",
        followUps: ["Dữ liệu đi từ MFM384 về app như thế nào?", "Cách xử lý khi app báo chưa có số liệu?"],
        keywords: ["mfm384", "dien ap", "dong dien", "cong suat", "kwh"],
      },
      {
        id: "data-workflow",
        category: "Kiến trúc",
        evidenceLevel: "hardware_pending",
        sourceLabel: "Sơ đồ luồng dữ liệu",
        question: "Dữ liệu đi từ MFM384 về app như thế nào?",
        answer:
          "Luồng thiết kế là MFM384 -> RS485/Modbus RTU -> PLC -> Ethernet -> Smart Home Server API -> app mobile/website. Cần raw log để xác nhận luồng thực tế.",
        steps: [
          "MFM384 đo điện áp, dòng điện, công suất và điện năng tại tủ điện.",
          "PLC S7-1200 đọc dữ liệu qua RS485/Modbus RTU và cập nhật vào Data Block.",
          "Backend Flask đọc giá trị từ PLC, lưu SQLite và trả API an toàn cho App / Web.",
        ],
        sectionHref: "#architecture",
        sectionLabel: "Xem sơ đồ luồng dữ liệu",
        followUps: ["App có điều khiển PLC trực tiếp không?", "MFM384 đo thông số nào?"],
        keywords: ["du lieu", "rs485", "modbus", "api", "app", "workflow"],
      },
      {
        id: "safe-control-flow",
        category: "An toàn",
        evidenceLevel: "software_verified",
        sourceLabel: "Chính sách điều khiển an toàn",
        question: "App có điều khiển PLC trực tiếp không?",
        answer:
          "Không nên điều khiển trực tiếp. App gửi lệnh lên backend, backend kiểm tra quyền, ghi log rồi mới chuyển lệnh xuống PLC. Cách này an toàn và dễ kiểm toán hơn.",
        steps: [
          "Người dùng bấm thao tác trên App hoặc Web Dashboard.",
          "Backend kiểm tra token đăng nhập, vai trò trong nhà và trạng thái E-Stop/liên động.",
          "Nếu hợp lệ, backend ghi nhận nhật ký rồi mới gửi lệnh xuống PLC.",
        ],
        sectionHref: "#architecture",
        sectionLabel: "Xem lớp bảo vệ điều khiển",
        followUps: ["Phân quyền trong nhà gồm những vai trò nào?", "Nút nhấn vật lý trên PLC có đồng bộ lên app không?"],
        keywords: ["dieu khien", "plc", "backend", "an toan", "lenh"],
      },
      {
        id: "physical-button-sync",
        category: "Phần cứng",
        evidenceLevel: "hardware_pending",
        sourceLabel: "Thiết kế đồng bộ trạng thái",
        question: "Nút nhấn vật lý trên PLC có đồng bộ lên app không?",
        answer:
          "Có thể đồng bộ nếu chương trình PLC cập nhật trạng thái thật vào tag/Data Block và backend đọc trạng thái đó để trả về app. App nên hiển thị trạng thái phản hồi, không chỉ hiển thị lệnh vừa bấm.",
        sectionHref: "#architecture",
        sectionLabel: "Xem cơ chế phản hồi",
        followUps: ["App có điều khiển PLC trực tiếp không?", "Cách xử lý khi app báo chưa có số liệu?"],
        keywords: ["nut nhan", "vat ly", "dong bo", "trang thai", "app"],
      },
      {
        id: "forecast-api",
        category: "AI Forecast",
        evidenceLevel: "offline_benchmark",
        sourceLabel: "Benchmark Forecast Canonical",
        question: "Forecast API hoạt động ra sao?",
        answer:
          "Kết quả canonical hiện là benchmark offline gồm persistence, seasonal baselines, Random Forest và XGBoost. Đây chưa phải dự báo vận hành từ dữ liệu PLC địa phương.",
        sectionHref: "#forecast",
        sectionLabel: "Xem mục AI Forecast",
        followUps: ["Chatbot trên web có phải model fine-tune chưa?", "Mẹo tiết kiệm điện giờ cao điểm?"],
        keywords: ["forecast", "ai", "du bao", "phu tai", "xgboost", "random forest"],
      },
      {
        id: "web-chatbot-scope",
        category: "Trợ lý Web",
        evidenceLevel: "software_verified",
        sourceLabel: "Cơ chế trợ lý tĩnh",
        question: "Chatbot trên web có phải model fine-tune chưa?",
        answer:
          "Không. Website hiện trả lời từ bộ tri thức tĩnh có dẫn nguồn và công cụ tính bậc thang EVN tại chỗ; không có model inference và chức năng này không thuộc kết quả benchmark dự báo.",
        followUps: ["250 kWh hết bao nhiêu tiền điện?", "Cách dùng App?"],
        keywords: ["chatbot", "fine tune", "model", "assistant"],
      },
      {
        id: "project-progress",
        category: "Tiến độ",
        evidenceLevel: "software_verified",
        sourceLabel: "Báo cáo trạng thái dự án",
        question: "Dự án đã hoàn thiện tới đâu?",
        answer:
          "Xác minh phần mềm ngày 10/09/2026 đạt 42/42 kiểm thử backend/control, 22/22 frontend contract và 21/21 web dashboard; forecast contracts 7 Python + 2 Node, research HEAD 7, admin audit 5 và room presentation 3 đều đạt. QA native còn chờ vì chưa có thiết bị adb hoặc AVD; chưa ghi nhận cài APK hay triển khai server. Bản ghi 09/09 giữ 39/39 backend/control và Android JavaScript export 1509 modules. Sa thải tải tự động vẫn bị khóa, nên việc cần ưu tiên là kiểm thử PLC/MFM384/tải thật và thu dữ liệu thực tế.",
        sectionHref: "#status",
        sectionLabel: "Xem tóm tắt tiến độ",
        followUps: ["Ba tầng tải và sa thải tự động đã hoạt động chưa?", "Cách dùng App?"],
        keywords: ["tien do", "hoan thien", "da lam", "chua lam", "kiem thu"],
      },
      {
        id: "load-tiers-safety",
        category: "An toàn",
        evidenceLevel: "hardware_pending",
        sourceLabel: "Cổng an toàn phần cứng",
        question: "Ba tầng tải và sa thải tự động đã hoạt động chưa?",
        answer:
          "Chưa. Ba tầng chỉ là thiết kế đề xuất: tầng 1 được bảo vệ, tầng 3 được xét trước và tầng 2 chỉ được xét sau khi quá tải kéo dài. Cổng an toàn AUTO_LOAD_SHEDDING_KW_SAFETY_READY vẫn bằng false; quota kWh không được dùng để tự cắt tải.",
        sectionHref: "#status",
        sectionLabel: "Xem trạng thái an toàn",
        followUps: ["Cảnh báo hạn mức qua Telegram và Zalo hoạt động thế nào?", "App có điều khiển PLC trực tiếp không?"],
        keywords: ["ba tang", "tang tai", "sa thai", "load shedding", "priority tier", "quota"],
      },
      {
        id: "guide-start",
        category: "Hướng dẫn người dân",
        evidenceLevel: "resident_guide",
        sourceLabel: "Hướng dẫn sử dụng Smart Home AI",
        question: "Cách bắt đầu sử dụng App và Web Dashboard cho người dân",
        answer:
          "Bạn có thể theo dõi điện năng và điều khiển thiết bị trong nhà bằng 4 bước đơn giản qua ứng dụng Android hoặc trình duyệt Web.",
        steps: [
          "Mở mục Trải nghiệm để quét mã QR tải App Android hoặc mở trực tiếp Web Dashboard.",
          "Đăng nhập bằng tài khoản Chủ nhà hoặc Thành viên được cấp.",
          "Xem công suất tức thời (kW), điện áp, dòng điện tại màn hình Tổng quan và bật/tắt theo từng phòng.",
          "Vào mục Hạn mức điện tháng để đặt ngưỡng kWh mong muốn và nhận cảnh báo sớm.",
        ],
        sectionHref: "#experience",
        sectionLabel: "Đi tới mã QR & Web Dashboard",
        followUps: ["Phân quyền trong nhà gồm những vai trò nào?", "250 kWh hết bao nhiêu tiền điện?", "Cảnh báo hạn mức qua Telegram và Zalo hoạt động thế nào?"],
        keywords: ["cach dung", "bat dau", "su dung app", "tai app", "dang nhap", "qr", "web dashboard", "huong dan"],
      },
      {
        id: "guide-evn-tariff",
        category: "Tiền điện EVN",
        evidenceLevel: "verified_calc",
        sourceLabel: "Biểu giá điện sinh hoạt 5 bậc (QĐ 2892/QĐ-BCT, từ 01/11/2026)",
        question: "Biểu giá điện sinh hoạt 5 bậc EVN và cách ước tính tiền điện",
        answer:
          "Hệ thống dùng biểu giá bán lẻ điện sinh hoạt 5 bậc theo QĐ 2892/QĐ-BCT (áp dụng từ 01/11/2026, chưa gồm VAT) để ước tính chi phí tháng. Bạn có thể gõ trực tiếp số kWh (ví dụ: \"250 kWh hết bao nhiêu tiền?\") để trợ lý tính chi tiết từng bậc ngay tại đây.",
        steps: [
          "Bậc 1 (0–100 kWh): 1.901 đ/kWh · Bậc 2 (101–200 kWh): 2.289 đ/kWh.",
          "Bậc 3 (201–400 kWh): 2.894 đ/kWh · Bậc 4 (401–700 kWh): 3.456 đ/kWh.",
          "Bậc 5 (từ 701 kWh trở lên): 3.844 đ/kWh.",
        ],
        followUps: ["150 kWh hết bao nhiêu tiền điện?", "250 kWh hết bao nhiêu tiền điện?", "Mẹo tiết kiệm điện giờ cao điểm?"],
        keywords: ["bac thang", "5 bac", "tien dien", "hoa don", "gia dien", "evn", "2892", "bao nhieu tien", "tinh tien"],
      },
      {
        id: "guide-roles",
        category: "Phân quyền",
        evidenceLevel: "resident_guide",
        sourceLabel: "Hướng dẫn phân quyền hộ gia đình",
        question: "Phân quyền trong nhà (Chủ nhà, Thành viên, Người xem) hoạt động thế nào?",
        answer:
          "Hệ thống chia 3 vai trò rõ ràng trong mỗi hộ gia đình để người lớn tuổi hoặc khách xem vẫn theo dõi được mà không bấm nhầm thiết bị.",
        steps: [
          "Chủ nhà: toàn quyền xem điện năng, điều khiển thiết bị, đặt hạn mức tháng và quản lý thành viên.",
          "Thành viên: xem số liệu điện năng và bật/tắt thiết bị theo quyền được Chủ nhà cấp.",
          "Người xem: chỉ theo dõi công suất, sản lượng tháng và cảnh báo; bị khóa mọi thao tác bật/tắt.",
        ],
        followUps: ["App có điều khiển PLC trực tiếp không?", "Cách dùng App?"],
        keywords: ["phan quyen", "chu nha", "thanh vien", "nguoi xem", "tai khoan", "quyen"],
      },
      {
        id: "guide-alerts",
        category: "Cảnh báo",
        evidenceLevel: "resident_guide",
        sourceLabel: "Hướng dẫn cảnh báo Telegram & Zalo",
        question: "Cảnh báo hạn mức qua Telegram và Zalo hoạt động thế nào?",
        answer:
          "Khi điện năng tích lũy trong tháng đạt 80% (sắp vượt) hoặc 100% (đã vượt) hạn mức do Chủ nhà đặt, backend sẽ gửi thông báo kèm gợi ý tiết kiệm qua Telegram hoặc Zalo.",
        steps: [
          "Ngưỡng 80%: nhắc sớm để gia đình chủ động giảm bớt thiết bị công suất lớn vào giờ cao điểm.",
          "Ngưỡng 100%: cảnh báo đã vượt hạn mức tháng và chỉ rõ có cần điều chỉnh thói quen dùng điện.",
          "Lưu ý an toàn: hệ thống chỉ cảnh báo, tuyệt đối không tự ngắt điện sinh hoạt.",
        ],
        sectionHref: "#gallery",
        sectionLabel: "Xem ảnh cảnh báo Telegram/Zalo",
        followUps: ["Ba tầng tải và sa thải tự động đã hoạt động chưa?", "Mẹo tiết kiệm điện giờ cao điểm?"],
        keywords: ["canh bao", "telegram", "zalo", "80%", "100%", "vuot han muc", "thong bao"],
      },
      {
        id: "guide-troubleshoot",
        category: "Khắc phục sự cố",
        evidenceLevel: "resident_guide",
        sourceLabel: "Hướng dẫn kiểm tra kết nối",
        question: "Cách xử lý khi app báo chưa có số liệu hoặc mất kết nối tủ điện",
        answer:
          "Khi mất mạng cục bộ hoặc tủ điện đang bảo trì, app sẽ hiển thị trạng thái chưa có số liệu thật thay vì hiển thị số liệu cũ gây hiểu nhầm.",
        steps: [
          "Kiểm tra kết nối Wi-Fi / 4G trên điện thoại và nguồn điện của bộ điều khiển tại tủ.",
          "Bấm nút Làm mới trong ứng dụng để kiểm tra kết nối API máy chủ.",
          "Nếu sử dụng thiết bị tại chỗ, kiểm tra màn hình HMI KTP700 và nút dừng khẩn cấp E-Stop trên mặt tủ.",
        ],
        sectionHref: "#gallery",
        sectionLabel: "Xem ảnh HMI & E-Stop",
        followUps: ["Nút nhấn vật lý trên PLC có đồng bộ lên app không?", "Cách dùng App?"],
        keywords: ["mat ket noi", "chua co so lieu", "loi", "khac phuc", "khong doc duoc", "e stop", "estop", "mat mang"],
      },
      {
        id: "guide-saving",
        category: "Tiết kiệm điện",
        evidenceLevel: "resident_guide",
        sourceLabel: "Khuyến nghị sử dụng điện gia đình",
        question: "Mẹo tiết kiệm điện giờ cao điểm cho gia đình",
        answer:
          "Giảm tải vào khung giờ cao điểm (17h–22h) giúp hạn chế nhảy lên bậc thang giá điện cao (bậc 4–5) và giữ tổng điện năng tháng dưới hạn mức.",
        steps: [
          "Đặt máy lạnh ở mức 26–27°C kết hợp quạt để giảm công suất máy nén.",
          "Hạn chế chạy đồng thời nhiều thiết bị nhiệt lớn (bình nóng lạnh, bàn ủi, ấm siêu tốc) vào buổi tối.",
          "Tận dụng chế độ Ngủ hoặc Vắng nhà trong app để tắt nhanh đèn và ổ cắm không cần thiết.",
          "Theo dõi cảnh báo 80% hạn mức sớm từ giữa tháng để điều chỉnh kịp thời.",
        ],
        followUps: ["250 kWh hết bao nhiêu tiền điện?", "Biểu giá điện sinh hoạt 5 bậc EVN?"],
        keywords: ["tiet kiem", "meo", "cao diem", "giam tien dien", "toi uu", "phong ngu"],
      },
    ],
  };

  root.PROJECT_KNOWLEDGE = PROJECT_KNOWLEDGE;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = PROJECT_KNOWLEDGE;
  }
})(typeof window !== "undefined" ? window : globalThis);
