export type CampusZone = 'all' | 'front' | 'center' | 'left' | 'right';

export interface CampusLocation {
  id: string;
  name: string;
  shortName: string;
  zone: Exclude<CampusZone, 'all'>;
  zoneLabel: string;
  description: string;
  highlight: string;
  anchor: [number, number, number];
  labelOffsetY: number;
  cameraPos: [number, number, number];
  targetPos: [number, number, number];
  accentColor: string;
}

export const OVERVIEW_CAMERA = {
  position: [36, 56, 86] as [number, number, number],
  target: [0, 2, 4] as [number, number, number],
};

export const CAMPUS_LOCATIONS: CampusLocation[] = [
  {
    id: 'gate',
    name: 'ประตูทางเข้าและป้ายวิทยาลัย',
    shortName: 'ประตูหน้า & ป้ายโรงเรียน',
    zone: 'front',
    zoneLabel: 'ด้านหน้า (ทิศใต้)',
    description:
      'ซุ้มประตูทางเข้าหลักติดถนนใหญ่ พร้อมป้ายชื่อวิทยาลัยเกษตรและเทคโนโลยีพะเยา ป้อมยาม และสระน้ำประดับหน้าอาคาร',
    highlight: 'ติดถนนใหญ่ทิศใต้ · มีไฟส่องสว่างป้ายยามค่ำคืน',
    anchor: [0, 0, 41.5],
    labelOffsetY: 8.5,
    cameraPos: [10, 12, 65],
    targetPos: [0, 2.5, 41],
    accentColor: '#0284c7',
  },
  {
    id: 'cafe',
    name: 'ร้านกาแฟปลูกรักษ์',
    shortName: 'ร้านกาแฟปลูกรักษ์',
    zone: 'front',
    zoneLabel: 'ด้านหน้า (ทิศใต้ · ขวามือ)',
    description:
      'คาเฟ่สไตล์รักษ์โลกตั้งอยู่ทางขวามือของประตูทางเข้า ตกแต่งด้วยไม้โทนอบอุ่น ลานนั่งกลางแจ้ง และแก้วกาแฟซิกเนเจอร์บนหลังคา',
    highlight: 'เครื่องดื่มจากผลผลิตเกษตร · บรรยากาศอบอุ่นยามค่ำ',
    anchor: [13.5, 0, 35],
    labelOffsetY: 7.5,
    cameraPos: [25, 10, 50],
    targetPos: [13.5, 2.2, 35],
    accentColor: '#d97706',
  },
  {
    id: 'shrine',
    name: 'หอพระพุทธรูปและสวนพฤกษศาสตร์',
    shortName: 'พระพุทธรูป & สวนพฤกษ์',
    zone: 'front',
    zoneLabel: 'ด้านหน้า (ทิศใต้ · ซ้ายมือ)',
    description:
      'ศาลาประดิษฐานพระพุทธรูปประจำวิทยาลัย ท่ามกลางร่มเงาต้นไม้เขียวขจีและสวนพฤกษศาสตร์ทางด้านหน้าฝั่งซ้าย',
    highlight: 'ลานสักการะร่มรื่น · พันธุ์ไม้ท้องถิ่นพะเยา',
    anchor: [-22, 0, 35],
    labelOffsetY: 8.2,
    cameraPos: [-32, 11, 51],
    targetPos: [-22, 2.5, 35],
    accentColor: '#ca8a04',
  },
  {
    id: 'main-building',
    name: 'อาคารเรียนหลัก 3 ชั้น หลังคาสีฟ้า',
    shortName: 'อาคารเรียนหลัก 3 ชั้น',
    zone: 'center',
    zoneLabel: 'โซนกลาง',
    description:
      'อาคารอำนวยการและอาคารเรียนหลักสูง 3 ชั้น โดดเด่นด้วยหลังคาทรงปั้นหยาสีฟ้าสดใส มุขทางเข้าสง่างาม และห้องเรียนครบครัน',
    highlight: 'ศูนย์กลางการเรียนรู้ · ไฟหน้าต่างสว่าง 3 ชั้นในเวลากลางคืน',
    anchor: [0, 0, -10],
    labelOffsetY: 14.5,
    cameraPos: [16, 16, 16],
    targetPos: [0, 4.5, -10],
    accentColor: '#2563eb',
  },
  {
    id: 'flagpole',
    name: 'เสาธงชาติและลานสนามหญ้ากลาง',
    shortName: 'เสาธงชาติ & สนามหญ้า',
    zone: 'center',
    zoneLabel: 'โซนกลาง',
    description:
      'ลานสนามหญ้าเขียวขจีใจกลางวิทยาลัย พร้อมเสาธงชาติไทยบนแท่นประดิษฐานสำหรับกิจกรรมเข้าแถวและพิธีการสำคัญ',
    highlight: 'ธงชาติโบกสะบัด · จุดรวมพลกลางวิทยาลัย',
    anchor: [0, 0, 12],
    labelOffsetY: 14.2,
    cameraPos: [18, 13, 28],
    targetPos: [0, 3.5, 11],
    accentColor: '#16a34a',
  },
  {
    id: 'library',
    name: 'อาคารวิทยบริการและห้องสมุด',
    shortName: 'อาคารวิทยบริการ',
    zone: 'center',
    zoneLabel: 'โซนกลาง',
    description:
      'อาคารบริการวิชาการและห้องสมุดดิจิทัลสำหรับค้นคว้าข้อมูลทางการเกษตรและเทคโนโลยี ตั้งอยู่เยื้องด้านขวาของอาคารหลัก',
    highlight: 'แหล่งเรียนรู้ตลอดชีวิต · สื่อการสอนเกษตรสมัยใหม่',
    anchor: [19, 0, -16],
    labelOffsetY: 9.8,
    cameraPos: [34, 14, 1],
    targetPos: [19, 3, -16],
    accentColor: '#db2777',
  },
  {
    id: 'dome',
    name: 'อาคารโดมอเนกประสงค์ (โดมดอยหลวง)',
    shortName: 'โดมอเนกประสงค์',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    description:
      'อาคารโดมหลังคาโค้งขนาดใหญ่สำหรับจัดกิจกรรมนักศึกษา กีฬาในร่ม และงานนิทรรศการเกษตรประจำปี',
    highlight: 'โครงหลังคาโค้งโปร่ง · สว่างไสวด้วยสปอร์ตไลท์ภายใน',
    anchor: [-28, 0, 8.5],
    labelOffsetY: 11.2,
    cameraPos: [-12, 14, 24],
    targetPos: [-28, 3.5, 8.5],
    accentColor: '#0891b2',
  },
  {
    id: 'basketball',
    name: 'สนามบาสเกตบอลกลางแจ้ง',
    shortName: 'สนามบาสเกตบอล',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    description:
      'สนามบาสเกตบอลพื้นสีสดใสพร้อมแป้นมาตรฐาน อัฒจันทร์เชียร์ข้างสนาม และเสาไฟส่องสว่างสำหรับเล่นกีฬายามเย็น',
    highlight: 'พื้นสนามมาตรฐาน · เสาไฟสปอร์ตไลท์ 4 มุมสนาม',
    anchor: [-28, 0, 24],
    labelOffsetY: 7.4,
    cameraPos: [-13, 12, 39],
    targetPos: [-28, 1.5, 24],
    accentColor: '#ea580c',
  },
  {
    id: 'auditorium',
    name: 'หอประชุมคำมอกหลวง',
    shortName: 'หอประชุมคำมอกหลวง',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    description:
      'หอประชุมขนาดใหญ่ประจำวิทยาลัยสำหรับงานพิธีมอบประกาศนียบัตร การประชุมวิชาการ และต้อนรับคณะศึกษาดูงาน',
    highlight: 'สถาปัตยกรรมล้านนาร่วมสมัย · รองรับผู้ร่วมงานจำนวนมาก',
    anchor: [-46, 0, 6],
    labelOffsetY: 9.5,
    cameraPos: [-32, 13, 22],
    targetPos: [-46, 2.8, 6],
    accentColor: '#b45309',
  },
  {
    id: 'mechanics',
    name: 'อาคารช่างกลเกษตรและศูนย์ Fix it',
    shortName: 'ช่างกลเกษตร & Fix it',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    description:
      'โรงฝึกปฏิบัติการเครื่องจักรกลการเกษตร ซ่อมบำรุงรถแทรกเตอร์ และศูนย์ซ่อมสร้างเพื่อชุมชน (Fix it Center)',
    highlight: 'โรงฝึกงานภาคปฏิบัติ · รถแทรกเตอร์และเครื่องมือเกษตร',
    anchor: [-44, 0, -15],
    labelOffsetY: 9.0,
    cameraPos: [-29, 13, 3],
    targetPos: [-44, 2.5, -15],
    accentColor: '#dc2626',
  },
  {
    id: 'canteen',
    name: 'โรงอาหารวิทยาลัย',
    shortName: 'โรงอาหาร',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    description:
      'โรงอาหารโปร่งสบายฝั่งขวาของวิทยาลัย รวมร้านอาหารพื้นเมืองพะเยา เครื่องดื่ม และโต๊ะนั่งรับประทานอาหารสำหรับนักศึกษา',
    highlight: 'เปิดโล่งรับลมธรรมชาติ · โคมไฟอบอุ่นสว่างในตอนกลางคืน',
    anchor: [27, 0, 18],
    labelOffsetY: 8.6,
    cameraPos: [40, 12, 34],
    targetPos: [27, 2.4, 18],
    accentColor: '#f97316',
  },
  {
    id: 'agri-plots',
    name: 'แปลงเกษตรและโรงเรือนปลูกพืช',
    shortName: 'แปลงเกษตร & โรงเรือน',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    description:
      'พื้นที่แปลงสาธิตการเกษตรอินทรีย์ แปลงผัก กะหล่ำปลี ข้าวโพด โรงเรือนอัจฉริยะ และศูนย์เรียนรู้เศรษฐกิจพอเพียง',
    highlight: 'แปลงสาธิตพืชไร่-ผักสวนครัว · โรงเรือนส่องสว่างตอนกลางคืน',
    anchor: [47, 0, 18],
    labelOffsetY: 8.4,
    cameraPos: [62, 15, 36],
    targetPos: [47, 2, 18],
    accentColor: '#15803d',
  },
  {
    id: 'pond',
    name: 'สระน้ำใหญ่และศาลาริมน้ำ',
    shortName: 'สระน้ำใหญ่',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    description:
      'แหล่งน้ำกักเก็บขนาดใหญ่สำหรับระบบชลประทานแปลงเกษตรและสาขาประมง พร้อมสะพานไม้และทางเดินพักผ่อนรอบสระ',
    highlight: 'ระบบนิเวศน้ำสมบูรณ์ · สะพานไม้ชมสระน้ำ',
    anchor: [32, 0, -3],
    labelOffsetY: 7.5,
    cameraPos: [49, 16, 14],
    targetPos: [32, 1, -3],
    accentColor: '#0ea5e9',
  },
  {
    id: 'livestock',
    name: 'โซนฟาร์มปศุสัตว์ (ฟาร์มวัว & แกะ)',
    shortName: 'ฟาร์มวัว & ปศุสัตว์',
    zone: 'right',
    zoneLabel: 'โซนขวา (ด้านบน)',
    description:
      'โรงเรือนเลี้ยงโคและปศุสัตว์สีแดง-ขาว พร้อมไซโลเก็บอาหารสัตว์ ทุ่งหญ้าเลี้ยงสัตว์ และอาคารสัตวศาสตร์',
    highlight: 'โรงนาสไตล์คลาสสิก · ฝูงวัวและทุ่งหญ้าเขียวขจี',
    anchor: [22, 0, -34],
    labelOffsetY: 9.8,
    cameraPos: [37, 15, -15],
    targetPos: [22, 2.5, -34],
    accentColor: '#e11d48',
  },
];

export const ZONE_OPTIONS: { id: CampusZone; label: string }[] = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'front', label: 'ด้านหน้า' },
  { id: 'center', label: 'โซนกลาง' },
  { id: 'left', label: 'โซนซ้าย' },
  { id: 'right', label: 'โซนขวา' },
];
