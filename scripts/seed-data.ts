import { drizzle } from "drizzle-orm/mysql2";
import { users, borrowerProfiles, investorProfiles } from "../drizzle/schema";

const db = drizzle(process.env.DATABASE_URL!);

// Danh sách người vay mẫu
const borrowers = [
  {
    userId: "borrower_001",
    name: "Nguyễn Văn An",
    email: "nguyenvanan@example.com",
    fullName: "Nguyễn Văn An",
    phone: "0901234567",
    address: "123 Nguyễn Huệ, Quận 1, TP.HCM",
    latitude: "10.7769",
    longitude: "106.7009",
    requestedAmount: 50000000,
    description: "Cần vay vốn kinh doanh quán cafe. Thế chấp sổ đỏ nhà riêng 80m2. Thời gian vay 12 tháng.",
  },
  {
    userId: "borrower_002",
    name: "Trần Thị Bình",
    email: "tranthibinh@example.com",
    fullName: "Trần Thị Bình",
    phone: "0902345678",
    address: "456 Lê Lợi, Quận 1, TP.HCM",
    latitude: "10.7740",
    longitude: "106.6980",
    requestedAmount: 100000000,
    description: "Vay vốn mở rộng cửa hàng thời trang. Có sổ đỏ căn hộ chung cư 70m2 làm tài sản thế chấp.",
  },
  {
    userId: "borrower_003",
    name: "Lê Minh Cường",
    email: "leminhcuong@example.com",
    fullName: "Lê Minh Cường",
    phone: "0903456789",
    address: "789 Điện Biên Phủ, Quận 3, TP.HCM",
    latitude: "10.7820",
    longitude: "106.6920",
    requestedAmount: 75000000,
    description: "Cần vốn sửa chữa nhà cửa. Thế chấp xe ô tô Toyota Vios 2020 và sổ đỏ đất 50m2.",
  },
  {
    userId: "borrower_004",
    name: "Phạm Thị Dung",
    email: "phamthidung@example.com",
    fullName: "Phạm Thị Dung",
    phone: "0904567890",
    address: "321 Võ Văn Tần, Quận 3, TP.HCM",
    latitude: "10.7780",
    longitude: "106.6890",
    requestedAmount: 60000000,
    description: "Vay vốn đầu tư kinh doanh online. Thế chấp sổ đỏ nhà cấp 4 diện tích 60m2.",
  },
  {
    userId: "borrower_005",
    name: "Hoàng Văn Em",
    email: "hoangvanem@example.com",
    fullName: "Hoàng Văn Em",
    phone: "0905678901",
    address: "654 Nguyễn Thị Minh Khai, Quận 1, TP.HCM",
    latitude: "10.7890",
    longitude: "106.6950",
    requestedAmount: 120000000,
    description: "Cần vốn mua thiết bị sản xuất. Thế chấp nhà xưởng 200m2 có sổ đỏ.",
  },
  {
    userId: "borrower_006",
    name: "Đỗ Thị Phương",
    email: "dothiphuong@example.com",
    fullName: "Đỗ Thị Phương",
    phone: "0906789012",
    address: "147 Pasteur, Quận 1, TP.HCM",
    latitude: "10.7800",
    longitude: "106.6970",
    requestedAmount: 80000000,
    description: "Vay vốn mở salon tóc. Thế chấp căn hộ chung cư 65m2.",
  },
  {
    userId: "borrower_007",
    name: "Vũ Minh Giang",
    email: "vuminhgiang@example.com",
    fullName: "Vũ Minh Giang",
    phone: "0907890123",
    address: "258 Hai Bà Trưng, Quận 3, TP.HCM",
    latitude: "10.7850",
    longitude: "106.6880",
    requestedAmount: 90000000,
    description: "Cần vốn kinh doanh nhà hàng. Thế chấp sổ đỏ nhà phố 4 tầng.",
  },
  {
    userId: "borrower_008",
    name: "Bùi Thị Hoa",
    email: "buithihoa@example.com",
    fullName: "Bùi Thị Hoa",
    phone: "0908901234",
    address: "369 Cách Mạng Tháng 8, Quận 10, TP.HCM",
    latitude: "10.7720",
    longitude: "106.6650",
    requestedAmount: 55000000,
    description: "Vay vốn mở cửa hàng tạp hóa. Thế chấp sổ đỏ đất 45m2.",
  },
  {
    userId: "borrower_009",
    name: "Ngô Văn Inh",
    email: "ngovanin@example.com",
    fullName: "Ngô Văn Inh",
    phone: "0909012345",
    address: "741 Lý Thường Kiệt, Quận 10, TP.HCM",
    latitude: "10.7690",
    longitude: "106.6620",
    requestedAmount: 70000000,
    description: "Cần vốn đầu tư vào dự án bất động sản. Thế chấp xe ô tô Honda CRV 2021.",
  },
  {
    userId: "borrower_010",
    name: "Trịnh Thị Kim",
    email: "trinhthikim@example.com",
    fullName: "Trịnh Thị Kim",
    phone: "0910123456",
    address: "852 Nguyễn Trãi, Quận 5, TP.HCM",
    latitude: "10.7560",
    longitude: "106.6680",
    requestedAmount: 65000000,
    description: "Vay vốn mở tiệm spa. Thế chấp sổ đỏ nhà cấp 4 diện tích 55m2.",
  },
  {
    userId: "borrower_011",
    name: "Lý Văn Long",
    email: "lyvanlong@example.com",
    fullName: "Lý Văn Long",
    phone: "0911234567",
    address: "963 Trần Hưng Đạo, Quận 5, TP.HCM",
    latitude: "10.7530",
    longitude: "106.6710",
    requestedAmount: 85000000,
    description: "Cần vốn kinh doanh vận tải. Thế chấp 2 xe tải 5 tấn.",
  },
  {
    userId: "borrower_012",
    name: "Mai Thị Minh",
    email: "maithiminh@example.com",
    fullName: "Mai Thị Minh",
    phone: "0912345678",
    address: "159 Nguyễn Văn Cừ, Quận 5, TP.HCM",
    latitude: "10.7580",
    longitude: "106.6640",
    requestedAmount: 95000000,
    description: "Vay vốn mở xưởng may. Thế chấp nhà xưởng 150m2 có sổ đỏ.",
  },
  {
    userId: "borrower_013",
    name: "Phan Văn Nam",
    email: "phanvannam@example.com",
    fullName: "Phan Văn Nam",
    phone: "0913456789",
    address: "357 Lạc Long Quân, Quận 11, TP.HCM",
    latitude: "10.7620",
    longitude: "106.6380",
    requestedAmount: 110000000,
    description: "Cần vốn đầu tư thiết bị y tế. Thế chấp căn hộ chung cư 90m2.",
  },
  {
    userId: "borrower_014",
    name: "Đinh Thị Oanh",
    email: "dinhthioanh@example.com",
    fullName: "Đinh Thị Oanh",
    phone: "0914567890",
    address: "753 Hòa Bình, Quận Tân Phú, TP.HCM",
    latitude: "10.7940",
    longitude: "106.6280",
    requestedAmount: 45000000,
    description: "Vay vốn mở cửa hàng bánh ngọt. Thế chấp sổ đỏ đất 40m2.",
  },
  {
    userId: "borrower_015",
    name: "Cao Văn Phúc",
    email: "caovanphuc@example.com",
    fullName: "Cao Văn Phúc",
    phone: "0915678901",
    address: "951 Tân Sơn Nhì, Quận Tân Phú, TP.HCM",
    latitude: "10.7990",
    longitude: "106.6250",
    requestedAmount: 125000000,
    description: "Cần vốn mở showroom ô tô. Thế chấp nhà phố 5 tầng có sổ đỏ.",
  },
  {
    userId: "borrower_016",
    name: "Hà Thị Quỳnh",
    email: "hathiquynh@example.com",
    fullName: "Hà Thị Quỳnh",
    phone: "0916789012",
    address: "246 Hoàng Văn Thụ, Quận Phú Nhuận, TP.HCM",
    latitude: "10.7990",
    longitude: "106.6780",
    requestedAmount: 72000000,
    description: "Vay vốn kinh doanh mỹ phẩm. Thế chấp căn hộ 60m2.",
  },
  {
    userId: "borrower_017",
    name: "Tô Văn Sơn",
    email: "tovanson@example.com",
    fullName: "Tô Văn Sơn",
    phone: "0917890123",
    address: "468 Phan Đăng Lưu, Quận Bình Thạnh, TP.HCM",
    latitude: "10.8020",
    longitude: "106.6950",
    requestedAmount: 88000000,
    description: "Cần vốn mở phòng gym. Thế chấp sổ đỏ nhà 3 tầng.",
  },
  {
    userId: "borrower_018",
    name: "Lưu Thị Tâm",
    email: "luuthitam@example.com",
    fullName: "Lưu Thị Tâm",
    phone: "0918901234",
    address: "579 Xô Viết Nghệ Tĩnh, Quận Bình Thạnh, TP.HCM",
    latitude: "10.8100",
    longitude: "106.7020",
    requestedAmount: 67000000,
    description: "Vay vốn mở trung tâm anh ngữ. Thế chấp căn hộ 75m2.",
  },
  {
    userId: "borrower_019",
    name: "Dương Văn Uy",
    email: "duongvanuy@example.com",
    fullName: "Dương Văn Uy",
    phone: "0919012345",
    address: "135 Nguyễn Xí, Quận Bình Thạnh, TP.HCM",
    latitude: "10.8150",
    longitude: "106.7100",
    requestedAmount: 105000000,
    description: "Cần vốn đầu tư công nghệ. Thế chấp nhà phố 4 tầng có sổ đỏ.",
  },
  {
    userId: "borrower_020",
    name: "Võ Thị Vân",
    email: "vothivan@example.com",
    fullName: "Võ Thị Vân",
    phone: "0920123456",
    address: "802 Đinh Bộ Lĩnh, Quận Bình Thạnh, TP.HCM",
    latitude: "10.8080",
    longitude: "106.7050",
    requestedAmount: 78000000,
    description: "Vay vốn mở cửa hàng điện thoại. Thế chấp sổ đỏ đất 65m2.",
  },
];

// Danh sách nhà đầu tư mẫu
const investors = [
  {
    userId: "investor_001",
    name: "Nguyễn Đức Anh",
    email: "nguyenducanh@example.com",
    fullName: "Nguyễn Đức Anh",
    phone: "0931234567",
    address: "100 Nguyễn Văn Linh, Quận 7, TP.HCM",
    latitude: "10.7350",
    longitude: "106.7200",
    maxLoanAmount: 500000000,
    preferredRadiusKm: 15,
  },
  {
    userId: "investor_002",
    name: "Trần Minh Bảo",
    email: "tranminhbao@example.com",
    fullName: "Trần Minh Bảo",
    phone: "0932345678",
    address: "200 Phạm Văn Đồng, Thủ Đức, TP.HCM",
    latitude: "10.8500",
    longitude: "106.7700",
    maxLoanAmount: 300000000,
    preferredRadiusKm: 10,
  },
  {
    userId: "investor_003",
    name: "Lê Thị Cẩm",
    email: "lethicam@example.com",
    fullName: "Lê Thị Cẩm",
    phone: "0933456789",
    address: "300 Võ Nguyên Giáp, Quận 2, TP.HCM",
    latitude: "10.7900",
    longitude: "106.7400",
    maxLoanAmount: 400000000,
    preferredRadiusKm: 20,
  },
  {
    userId: "investor_004",
    name: "Phạm Quốc Duy",
    email: "phamquocduy@example.com",
    fullName: "Phạm Quốc Duy",
    phone: "0934567890",
    address: "400 Lê Văn Việt, Quận 9, TP.HCM",
    latitude: "10.8400",
    longitude: "106.7900",
    maxLoanAmount: 600000000,
    preferredRadiusKm: 25,
  },
  {
    userId: "investor_005",
    name: "Hoàng Thị Hằng",
    email: "hoangthihang@example.com",
    fullName: "Hoàng Thị Hằng",
    phone: "0935678901",
    address: "500 Kha Vạn Cân, Thủ Đức, TP.HCM",
    latitude: "10.8600",
    longitude: "106.7800",
    maxLoanAmount: 350000000,
    preferredRadiusKm: 12,
  },
];

async function seedData() {
  console.log("🌱 Bắt đầu seed dữ liệu...");

  try {
    // Insert borrowers
    console.log("📝 Đang tạo người vay...");
    for (const borrower of borrowers) {
      // Insert user
      await db.insert(users).values({
        id: borrower.userId,
        name: borrower.name,
        email: borrower.email,
        role: "borrower",
        loginMethod: "oauth",
      }).onDuplicateKeyUpdate({ set: { name: borrower.name } });

      // Insert borrower profile
      await db.insert(borrowerProfiles).values({
        userId: borrower.userId,
        fullName: borrower.fullName,
        phone: borrower.phone,
        address: borrower.address,
        latitude: borrower.latitude,
        longitude: borrower.longitude,
        requestedAmount: borrower.requestedAmount,
        description: borrower.description,
        status: "approved", // Auto approve for demo
        verified: true,
      }).onDuplicateKeyUpdate({ set: { fullName: borrower.fullName } });
    }
    console.log(`✅ Đã tạo ${borrowers.length} người vay`);

    // Insert investors
    console.log("📝 Đang tạo nhà đầu tư...");
    for (const investor of investors) {
      // Insert user
      await db.insert(users).values({
        id: investor.userId,
        name: investor.name,
        email: investor.email,
        role: "investor",
        loginMethod: "oauth",
      }).onDuplicateKeyUpdate({ set: { name: investor.name } });

      // Insert investor profile
      await db.insert(investorProfiles).values({
        userId: investor.userId,
        fullName: investor.fullName,
        phone: investor.phone,
        address: investor.address,
        latitude: investor.latitude,
        longitude: investor.longitude,
        maxLoanAmount: investor.maxLoanAmount,
        preferredRadiusKm: investor.preferredRadiusKm,
        verified: true,
      }).onDuplicateKeyUpdate({ set: { fullName: investor.fullName } });
    }
    console.log(`✅ Đã tạo ${investors.length} nhà đầu tư`);

    console.log("🎉 Hoàn thành seed dữ liệu!");
    console.log(`📊 Tổng kết: ${borrowers.length} người vay, ${investors.length} nhà đầu tư`);
  } catch (error) {
    console.error("❌ Lỗi khi seed dữ liệu:", error);
    throw error;
  }
}

seedData()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

