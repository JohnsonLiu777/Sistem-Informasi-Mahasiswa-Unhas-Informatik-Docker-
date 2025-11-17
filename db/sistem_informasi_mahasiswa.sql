-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Nov 17, 2025 at 04:22 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `sistem_informasi_mahasiswa`
--

-- --------------------------------------------------------

--
-- Table structure for table `dosen`
--

CREATE TABLE `dosen` (
  `id` int(11) NOT NULL,
  `nip` varchar(20) NOT NULL,
  `nama` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `dosen`
--

INSERT INTO `dosen` (`id`, `nip`, `nama`) VALUES
(48, '196404271989101002', 'Dr. Ir. Zahir Zainuddin, M.Sc'),
(49, '197507162002121004', 'Prof. Dr. Ir. Indrabayu, S.T., M.T.M.Bus.Sys.IPM.ASEAN.Eng'),
(50, '197309221999031001', 'Prof. Dr. Eng. Ir. Muhammad Niswar, ST, M.IT'),
(51, '197310101998021001', 'Prof. Dr. Ir. Amil Ahmad Ilham, S.T., M.T'),
(52, '196108131988112001', 'Dr. Ir. Ingrid Nurtanio, M.T.'),
(53, '197404262005011002', 'Prof. Adnan, S.T., M.T., Ph.D'),
(54, '197211142005012001', 'Novy Nur R.A Mokobombang, ST., Ms.Tm., Ph.D'),
(55, '198202162008122001', 'Elly Warni, S.T., M.T.'),
(56, '197503132009121003', 'Dr.Eng. Ady Wahyudi Paundu, S.T., M.T'),
(57, '198404032010121004', 'Dr. Ir. Zulkifli Tahir, S.T., M.Sc'),
(58, '198310082012122003', 'Mukarramah Yusuf, B.Sc., M.Sc., Ph.D'),
(59, '198305102014041001', 'A. Ais Prayogi Alimuddin, ST. M.Eng'),
(60, '196007161987121002', 'Ir. Christoforus Yohannes, M.T'),
(61, '199012012018074001', 'Anugrayani Bustamin, Ir.ST., M.T'),
(62, '199011282019043001', 'Iqra Aswad, ST., M.T'),
(63, '199405222022043001', 'Muhammad Alief Fahdal Imran Qemar, Ir.ST., M.Sc'),
(64, '198703092024124001', 'Tyanita Putri Marindah Wardhani, Ir., M.Inf'),
(65, '199106192024062002', 'Arilyanti Nurdin, ST., M.T'),
(66, '199510262024123001', 'Muhammad Abdillah Rahmat, S.T., M.T'),
(67, '199912242024124001', 'Herlina Anwar, ST., M.Kom'),
(68, '111111111111', 'NON');

-- --------------------------------------------------------

--
-- Table structure for table `kategori_matakuliah`
--

CREATE TABLE `kategori_matakuliah` (
  `id` int(11) NOT NULL,
  `nama_kategori` varchar(100) NOT NULL,
  `detail` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `kategori_matakuliah`
--

INSERT INTO `kategori_matakuliah` (`id`, `nama_kategori`, `detail`) VALUES
(1, 'Matakuliah Wajib', 'Matakuliah yang wajib diambil oleh seluruh mahasiswa dalam program studi ini.'),
(2, 'Matakuliah Pilihan', 'Matakuliah pilihan yang dapat diambil oleh mahasiswa sesuai dengan minat atau kebutuhan jurusan.'),
(3, 'Kerja Praktek', 'Program praktikum yang dilakukan oleh mahasiswa di dunia industri atau lembaga untuk mendapatkan pengalaman kerja.'),
(4, 'Seminar Hasil', 'Matakuliah yang diambil mahasiswa untuk mempresentasikan hasil penelitian atau topik yang relevan dalam seminar.'),
(5, 'Skripsi', 'Matakuliah yang terkait dengan penulisan dan penyelesaian tugas akhir atau skripsi mahasiswa.');

-- --------------------------------------------------------

--
-- Table structure for table `kp`
--

CREATE TABLE `kp` (
  `id` int(11) NOT NULL,
  `mahasiswa_id` int(11) NOT NULL,
  `tempat_kp` varchar(100) NOT NULL,
  `tgl_mulai` date NOT NULL,
  `tgl_selesai` date NOT NULL,
  `dosen_pembimbing_kp_id` int(11) NOT NULL,
  `nama_supervisor` varchar(100) DEFAULT NULL,
  `matakuliah_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `kp`
--

INSERT INTO `kp` (`id`, `mahasiswa_id`, `tempat_kp`, `tgl_mulai`, `tgl_selesai`, `dosen_pembimbing_kp_id`, `nama_supervisor`, `matakuliah_id`) VALUES
(42, 261, 'Malaka', '2025-11-05', '2025-11-27', 60, 'Rahmat', 84);

-- --------------------------------------------------------

--
-- Table structure for table `magang`
--

CREATE TABLE `magang` (
  `id` int(11) NOT NULL,
  `mahasiswa_id` int(11) NOT NULL,
  `tempat_magang` varchar(100) NOT NULL,
  `tgl_mulai` date NOT NULL,
  `tgl_selesai` date NOT NULL,
  `nama_supervisor` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `magang`
--

INSERT INTO `magang` (`id`, `mahasiswa_id`, `tempat_magang`, `tgl_mulai`, `tgl_selesai`, `nama_supervisor`) VALUES
(140, 261, 'Malaka', '2025-11-01', '2025-11-27', 'Rahamat');

-- --------------------------------------------------------

--
-- Table structure for table `mahasiswa`
--

CREATE TABLE `mahasiswa` (
  `id` int(11) NOT NULL,
  `nim` varchar(20) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `tanggal_lahir` date DEFAULT NULL,
  `angkatan` year(4) DEFAULT NULL,
  `no_telp` varchar(15) DEFAULT NULL,
  `no_telp_ortu` varchar(15) DEFAULT NULL,
  `alamat` text DEFAULT NULL,
  `dosen_pa_id` int(11) DEFAULT NULL,
  `status` enum('Belum Lulus','Lulus','Drop Off') DEFAULT 'Belum Lulus'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `mahasiswa`
--

INSERT INTO `mahasiswa` (`id`, `nim`, `nama`, `tanggal_lahir`, `angkatan`, `no_telp`, `no_telp_ortu`, `alamat`, `dosen_pa_id`, `status`) VALUES
(61, 'D121251001', 'A. AHMAD ZAIDUN DHIYAULHAQ', '2025-10-01', '2025', '83132940884', '85242484848', 'Jl. Malino No.2, Borongloe, Kec. Bontomarannu, Kabupaten Gowa, Sulawesi Selatan 92119', 68, 'Belum Lulus'),
(62, 'D121251003', 'MEGUMI KHAIRUNNISA', '2025-10-02', '2025', '85753030206', '81342274343', 'Jalan Poros App Blok B No. 23, Romang Lompoa, Bontomarannu, Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(63, 'D121251004', 'MUH. YUDHA DAMANHURI', '2025-10-03', '2025', '85824369450', '81342981313', 'RFCH+MHP, Jl. Pesona Prima Griya, Bangkala, Kec. Manggala, Kota Makassar, Sulawesi Selatan 90235', 68, 'Belum Lulus'),
(64, 'D121251005', 'NURUL RIFKA ANNISA', '2025-10-04', '2025', '82151058821', '85298329882', 'JL. ABDUL KADIR T. SESSU, KEL. SIMPANG BILANGAN, KEC. BARRU, KAB. BARRU, SULAWESI SELATAN', 68, 'Belum Lulus'),
(65, 'D121251006', 'RAY RANGGA BIMANSYAH', '2025-10-05', '2025', '81344450960', '81248116326', 'Jl.mangga,kel.romanglompoa,kec.bontomarannu,Kabupaten.gowa,Sulawesi Selatan(kost karunia)', 68, 'Belum Lulus'),
(66, 'D121251007', 'Nur Fadiyah Syafiqah', '2025-10-06', '2025', '82156587638', '81242824297', 'Gowa Residence C.11, Jl. Kacong dg.Lalang, Kel. Tombolo Pao, Kec. Somba Opu, Kab. Gowa, Sulawesi Selatan.', 68, 'Belum Lulus'),
(67, 'D121251008', 'Muhammad Akbar', '2025-10-07', '2025', '81248640564', '85242830841', 'jl cendano,kel.romanglompao,kec.bontomarannu,kab.gowa,prov,sulawesi selatan', 68, 'Belum Lulus'),
(68, 'D121251009', 'NURUL FIQHRANIE AZIZAH ASHFAR', '2025-10-08', '2025', '85241141848', '85241835606', 'Griya Maleo Indah no A/8, kelurahan kassi-kassi, kecamatan Rappocini, Kota Makassar, Provinsi Sulawesi Selatan', 68, 'Belum Lulus'),
(69, 'D121251010', 'A M AKRAM NURSANDI', '2025-10-09', '2025', '81355984132', '8114105899', 'jl. KH Wahid Hasyim no 234, kelurahan Sungguminasa, Kecamatan Somba Opu, Kabupaten gowa, Provinsi Sulawesi Selatan', 68, 'Belum Lulus'),
(70, 'D121251011', 'ASSHIDIQ SYUHADA', '2025-10-10', '2025', '82259901676', '81241959407', 'Jalan ap pettarani komp.Unm b.5, kelurahan Tidung, kecamatan Rappocini', 68, 'Belum Lulus'),
(71, 'D121251012', 'BRIGITTE MARGIE GABRIELLA ANGELISTA', '2025-10-11', '2025', '81354921674', '8991591669', 'Jl. Hati Murni Lorong 2 No.59/15, Tamarunang, Kec. Mariso, Kota Makassar, Sulawesi Selatan 90126', 68, 'Belum Lulus'),
(72, 'D121251013', 'Dinda Nor’aini', '2025-10-12', '2025', '82297407216', '81243124622', 'Jl.Toddopuli 18 Baru, lorong 1', 68, 'Belum Lulus'),
(73, 'D121251014', 'YAZID NURSYAFIQI', '2025-10-13', '2025', '87723798929', '85249266977', 'Kost Al-Ghasan belakang Kampus Unhas Teknik. Desa Mawang,Kec. Somba Opu,Kab. Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(74, 'D121251015', 'ANDI MUHAMMAD EMIR ALI MOURINHO', '2025-10-14', '2025', '81342175009', '8124213019', 'Graha Mallengkeri Blok AR.7 No.2, Kelurahan Mangasa, Kecamatan Tamalate, Kota Makassar, Provinsi Sulawesi Selatan.', 68, 'Belum Lulus'),
(75, 'D121251016', 'SAMUEL ANUGERAH AGUNG', '2025-10-15', '2025', '81347669733', '81342136015', 'Jalan STTP Gowa No 12. Romang Lompoa, Bontomarannu, Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(76, 'D121251017', 'Andini Nurul Maulyah', '2025-10-16', '2025', '81524518241', '811472580', 'Jl. Syekh Yusuf Kompleks Kodam Katangka A.19. Kec Rappocini. Kel Minasa Upa, 90221. Kota Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(77, 'D121251018', 'Dzaki Naufal Dhirgham', '2025-10-17', '2025', '81998292588', '85343977885', 'Jl A. P. Pettarani 3 LR 6 No 3B, Tamamaung, Kec. Panakkukang, Kota Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(78, 'D121251019', 'SYAFIRA AZZA RAMADHANI', '2025-10-18', '2025', '82220917213', '85218232817', 'QQ/15, Perumahan Mutiara Indah Village • Perumahan Mutiara Indah Village Blok Qq No. 15, Romangpolong, Somba Opu, Gowa, Sulawesi Selatan.', 68, 'Belum Lulus'),
(79, 'D121251020', 'FATIH MUHAMMAD FAWWAZ', '2025-10-19', '2025', '82152639067', '81355669706', 'Jalan taman makam pahlawan BTN Paropo Blok A no.33, Paropo, Panakkukang, Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(80, 'D121251021', 'MUH. KHAIRUN AFRIDZAKI TAKDIR', '2025-10-20', '2025', '82343697140', '81342662241', 'Jl. Bakung No. 2 Pondok Madinah, Sudiang, Biringkanaya, Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(81, 'D121251023', 'NABILAH PRATIWI. S', '2025-10-21', '2025', '85232398373', '81342661972', 'Jalan Kenari, Kelurahan Bulupabbulu, Kecamatan Tempe, Kota/Kabupaten Wajo, Provinsi Sulawesi Selatan', 68, 'Belum Lulus'),
(82, 'D121251024', 'Zia Ulhaq', '2025-10-22', '2025', '82316474933', '811424423', 'Citraland Tallasa City, Cluster Blue Aqua, Blok B5/27, Tamalanrea, Kota Makassar, Sulawesi Selatan.', 68, 'Belum Lulus'),
(83, 'D121251025', 'ARDEVA FEBRINA PRAMEISYA', '2025-10-23', '2025', '85298477792', '81355353456', 'Btn Makkio Baji Blok A no 3, Bangkala, Manggala, Kota Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(84, 'D121251026', 'MUHAMMAD ANDIKA SETIA NEGARA BS', '2025-10-24', '2025', '85298252363', '811466463', 'JL. ULUWATU UTARA NO. 7 BALI REGENCY PERUMAHAN BUKIT BARUGA/MAKASSAR/SULAWESI SELATAN', 68, 'Belum Lulus'),
(85, 'D121251028', 'AHMAD ZULTAUFIQ BURHANUDDIN', '2025-10-25', '2025', '85956225648', '85399638011', 'BTN Paccinongan Harapan PA 16/10, Paccinongan, Somba Opu, Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(86, 'D121251030', 'AHMAD HANIF AL MIQDAD', '2025-10-26', '2025', '82190233228', '811414335', 'perumahan nusa harapan permai F8 No.6, katimbang, Biringkanaya, Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(87, 'D121251031', 'JAMIL FAIZ', '2025-10-27', '2025', '85298976513', '82344536455', 'Perum The Mountain Village BII No. 19, Pattallassang, Pattallassang, Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(88, 'D121251032', 'Fithrianny Rahmadhany', '2025-10-28', '2025', '85714619684', '85396171747', 'Jl. Mahoni, Romang Lompoa, Kec. Bontomarannu, Kab. Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(89, 'D121251033', 'MUH. AIMAN CHAERUDDIN', '2025-10-29', '2025', '85345552007', '82239485455', 'KOMP. MINASA SARI BLOK B 10 NO. 25 KOTA MAKASSAR PROV. SULAWESI SELATAN 90221, RT/RW: 3/3\r\nDusun/Kelurahan: /MINASA UPA', 68, 'Belum Lulus'),
(90, 'D121251034', 'DIMAS KHAIRIANSYAH SUTARNO', '2025-10-30', '2025', '82271192079', '81243802157', 'Dg Tata Raya, Parang Tambung, Tamalate, Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(91, 'D121251035', 'Fuad Ali Zurriyat', '2025-10-31', '2025', '82299944263', '8124287019', 'BTP Blok AD Jl. Keberkahan No. 264, Kel. Katimbang, Kec. Biringkanaya, Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(92, 'D121251037', 'MUHAMMAD ADAM', '2025-11-01', '2025', '89521345665', '85299378442', 'Jl.tangamaparaya, kelurahan Tamangapa, kecamatan Manggala, kota makassar', 68, 'Belum Lulus'),
(93, 'D121251038', 'ZAHRA SALSABILA', '2025-11-02', '2025', '81340057051', '82187658051', 'Jl. Bonto Duri 1 Griya Harapan Bonto Duri 1 Kav.09, Kel. Pa’baeng-baeng, Kec. Tamalate, Kota Makassar, Provinsi Sulawesi Selatan', 68, 'Belum Lulus'),
(94, 'D121251039', 'Geraldo Faiqal Arafah', '2025-11-03', '2025', '81243750728', '811443383', 'Jl. Malino, Borongloe, Bontomarannu, Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(95, 'D121251040', 'ANDI RADIT AL KHALIFI SETIAWAN', '2025-11-04', '2025', '82192351129', '85343975461', 'BTN MINASA UPA BLOK AB11/2', 68, 'Belum Lulus'),
(96, 'D121251041', 'MUH. KHAIRAAN KHAALISH S.', '2025-11-05', '2025', '85254232721', '85394338589', 'Kompleks Mengapa Permai Blok O1 No. 9', 68, 'Belum Lulus'),
(97, 'D121251042', 'SYAQILA KIREINA ABDIGA', '2025-11-06', '2025', '85255136516', '82196968800', 'BTN Minasa Upa blok L15 No.11, kel. gunung sari, kec. Rappocini, Kota Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(98, 'D121251043', 'FARADIKA ABD KADIR', '2025-11-07', '2025', '82188111321', '81356829909', 'Jl. Malino, Sungguminasa, Bontomaranu, Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(99, 'D121251044', 'KEISYA NABILA ANASTASIA ANSAR', '2025-11-08', '2025', '85166150559', '81346569968', 'Jl. Bangkala Raya No.69, RT.001/RW.01, Bangkala, Kec. Manggala, Kota Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(100, 'D121251045', 'Muhammad Fadhil Akbar', '2025-11-09', '2025', '82193694037', '85242048474', 'Dekat Borongloe, Kec. Bontomarannu, Kabupaten Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(101, 'D121251046', 'RANGGA BOBY BULO', '2025-11-10', '2025', '82190173589', '82190230653', 'perumahan royal spring, jalan hertasning gowa, paccinongan, somba opu, kab. gowa, sulawesi selatan', 68, 'Belum Lulus'),
(102, 'D121251047', 'NUR ZAKIA DP', '2025-11-11', '2025', '85129035512', '85756302837', 'BTN Gardenia Blok E No. 11, Karampuang, Kec. Panakkukang, Kota Makassar, Sulawesi Selatan 90231', 68, 'Belum Lulus'),
(103, 'D121251048', 'ALIYA ARTIKA BAHNI', '2025-11-12', '2025', '85392192952', '82318508291', 'Jl. Lamtoro, Romang Lompoa, Kec. Bontomarannu, Kabupaten Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(104, 'D121251049', 'ADITYA NOFRIYANTO MANGKASA', '2025-11-13', '2025', '81524778314', '81523955771', 'Jl. Malino, Romang Lompoa, Kec. Bontomarannu, Kabupaten Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(105, 'D121251050', 'Nadhira Ilmi Khaerani', '2025-11-14', '2025', '85656004526', '811414801', 'Jalan Baji Dakka, Karang Anyar, Mamajang, Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(106, 'D121251051', 'MARFIN JONATHAN TANKO PUTRA', '2025-11-15', '2025', '89601272684', '8114121273', 'Jalan sungai cerekang No. 38 ,Pisang Utara, Ujung Pandang, Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(107, 'D121251052', 'Willy Christian', '2025-11-16', '2025', '85240598221', '81241731383', 'Jl. Nangka, Romang Lompoa, Kec. Bontomarannu, Kabupaten Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(108, 'D121251053', 'BELIA ATALIE MUTHMAINNAH', '2025-11-17', '2025', '82189327084', '85242294959', 'Jl. Malino, Sungguminasa, Kec. Bontomarannu, Kabupaten Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(109, 'D121251054', 'RAUL RAMADHAN', '2025-11-18', '2025', '82290713973', '8114031072', 'Jl. Mangga No.47, Kelurahan Romang lompoa, kec. bontomarannu, kabupaten gowa, sulawesi selatan.', 68, 'Belum Lulus'),
(110, 'D121251055', 'MUHAMMAD BAGUS WIDIYANTO', '2025-11-19', '2025', '82238029162', '85342433131', 'Perumahan Teknik Gowa H/76 Borongloe, Kec. Bontomarannu, Kabupaten Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(111, 'D121251056', 'Arundaffa Nahara', '2025-11-20', '2025', '85173415057', '82196603552', 'Jl.Tidung 9 STP.20 No.222', 68, 'Belum Lulus'),
(112, 'D121251057', 'Muhammad Nurfahmi Hamka', '2025-11-21', '2025', '85757659013', '8114163970', 'Jln. Ance dg. Ngoyo no 19.A , Kel. Masale, Kec. Panakukkang, Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(113, 'D121251058', 'SHALOMI ALEYKA ELTER PETER', '2025-11-22', '2025', '85141353419', '81354846640', 'Barombong Permai A/5, Barombong, Tamalate, Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(114, 'D121251059', 'NURUL AZISA', '2025-11-23', '2025', '82190677382', '85342606655', '\r\nRomang Lompoa, Kel. Borongloe, Kec. Bontomarannu, Kab. Gowa, Prov. Sulawesi Selatan', 68, 'Belum Lulus'),
(115, 'D121251060', 'FAKHIROH PANNYIWI', '2025-11-24', '2025', '82311892593', '81254046973', 'Jalan Perumnas Antang Raya Blok 2 No. 50, Manggala, Manggala, Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(116, 'D121251061', 'Chelsi Pracisa Lantong', '2025-11-25', '2025', '8875984417', '85399711761', 'Jalan stpp gowa romang lompoa, kecamatan:Bonto marannu, kabupaten:gowa', 68, 'Belum Lulus'),
(117, 'D121251062', 'ULYA HASHIFAH', '2025-11-26', '2025', '895412753828', '81355992213', 'Jl. Toa Daeng 3 Lr. 6 No. 24F, Kelurahan Batua, Kecamatan Manggala, Kota Makassar, Provinsi Sulawesi Selatan', 68, 'Belum Lulus'),
(118, 'D121251063', 'AFIFAH SHAFIRA PUTRI MEIMA', '2025-11-27', '2025', '82111041513', '82152896502', 'Jl. Aroepala, Komp. Permata Hijau Lestari Q2/24, Kel. Kassi-kassi, Kec. Rappocini, Kota Makassar, Provinsi Sulawesi Selatan', 68, 'Belum Lulus'),
(119, 'D121251064', 'Auliya Magfirani Arzal', '2025-11-28', '2025', '81243957424', '81222235555', 'Desa Beteleme, Jl.tadulako Kec.Lembo Kab.Morowali Utara, Provinsi Sulawesi Tengah', 68, 'Belum Lulus'),
(120, 'D121251065', 'Thirza Alyaa Shoffiyah Salsabila. A', '2025-11-29', '2025', '82192405686', '85240687205', 'Jl. Malino No.2, Borongloe, Kec. Bontomarannu, Kabupaten Gowa, Sulawesi Selatan 92119', 68, 'Belum Lulus'),
(121, 'D121251066', 'REYHAN FAHREZA', '2025-11-30', '2025', '89602810380', '81355114898', 'Jalan Pinus No. 12e, Romang Lompoa, Bontomarannu, Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(122, 'D121251067', 'FATHAN ABDA\'U YUSNAWIR', '2025-12-01', '2025', '81297365271', '85216159293', 'Jl. Macanda II, kelurahan Romang Lompoa, Kec.Bontomarannu, Kab.Gowa (Rumah kos afnan)', 68, 'Belum Lulus'),
(123, 'D121251068', 'RAYHAAN ALIF ALAMSYAH', '2025-12-02', '2025', '82194510087', '82271005231', 'JL. TAIPALELENG DESA BONTOBIRAENG KEC. BONTONOMPO KAB. GOWA PROV. SULAWESI SELATAN', 68, 'Belum Lulus'),
(124, 'D121251069', 'Ismi Amalia Puteri', '2025-12-03', '2025', '85657237608', '8124232478', 'BTP Jl. Kerukunan Barat 8 No.336', 68, 'Belum Lulus'),
(125, 'D121251070', 'NADHIEF SATRIO UTOMO', '2025-12-04', '2025', '82259283557', '81355012272', 'jl toddopuli 10 komp griya puspita sari keluragan borong kecamatan manggala kota makassar provinsi sulawesi selatan', 68, 'Belum Lulus'),
(126, 'D121251071', 'FARREL GIOVANNI JAOHARI', '2025-12-05', '2025', '895384961429', '89612811900', 'Jl. Kalimantan No. 87, Kel. Mampu, Kec. Wajo, Kota Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(127, 'D121251072', 'Muhammad Nashwan Indrabayu', '2025-12-06', '2025', '82187169696', '811462675', 'Jln. Hertasning III No. 11 A, Tidung, Kacamatan, Kota Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(128, 'D121251073', 'MUH. ZACKY SHAFWAN NAJAMUDDIN', '2025-12-07', '2025', '82190849830', '8124139144', 'Perumahan Murina Manggala Regency Blok B nomor 4, Kel. Manggala, Kec. Manggala, Kota Makassar, Provinsi Sulawesi Selatan', 68, 'Belum Lulus'),
(129, 'D121251074', 'NAJLA KAYLA MUTI', '2025-12-08', '2025', '85696405659', '882020232783', 'Jalan salak, Kelurahan Mawang, Kecamatan Sumba Opu, Kabupaten Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(130, 'D121251075', 'CHRISTIAN TIGOR OLOAN LANDE', '2025-12-09', '2025', '85161382744', '81242145092', 'BTP blok L/41, tamalanrea, Makassar', 68, 'Belum Lulus'),
(131, 'D121251076', 'RIZKY ACHMAD FAHREZI. S', '2025-12-10', '2025', '81244405094', '812417405', 'Jalan Ir. H. Juanda 1 No. 8, Wala-walaya, Kec. Tallo, Kota Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(132, 'D121251077', 'MUHAMMAD ABYAN NAZHIR ARIFIN', '2025-12-11', '2025', '895806331735', '85398341272', 'Jl. Sepakat No.31, Kel. Karuwisi, Kec. Panakkukang, Kota Makassar, Provinsi Sulawesi Selatan', 68, 'Belum Lulus'),
(133, 'D121251078', 'Fadheel Shahreza Manjakari', '2025-12-12', '2025', '82144514658', '81353729299', 'Jl. Nangka No.43, Romang Polong, Kec. Bontomarannu, Kab. Gowa, Prov. Sulawesi Selatan', 68, 'Belum Lulus'),
(134, 'D121251079', 'M. ZAKY SABILAH ROSYADI', '2025-12-13', '2025', '81527430875', '82347760011', 'Jl. Sultan Hasanuddin, Kel. Sombalabella, Kec. Pattallassang, Kab. Takalar, Sulawesi Selatan', 68, 'Belum Lulus'),
(135, 'D121251080', 'M. ARUNG FIKARTSANI', '2025-12-14', '2025', '83162919227', '82190409254', 'Jl. Baji Gau Kompleks KPKN No.37F, Bongaya, Tamalate, Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(136, 'D121251081', 'CHIVA AZ-ZAHRAWANI', '2025-12-15', '2025', '85796250207', '85240052108', 'BTN Timurama 1, Kel. Macege, Kec. Tanete Riattang Barat, Kabupaten Bone, Sulawesi Selatan', 68, 'Belum Lulus'),
(137, 'D121251082', 'MUH.MUHARDI', '2025-12-16', '2025', '82112501203', '811417895', 'perum. permata Regency sudiang blok L No. 3,Laikang,biringkanaya, kota makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(138, 'D121251083', 'M. IQDAM RIF\'AT SYARIEF', '2025-12-17', '2025', '82214757627', '81342921017', 'Jl. Rutan No. 10, Gn. Sari, Kec. Rappocini, Kota Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(139, 'D121251084', 'FANNY PRICILIA NOVIANTI FAHRUL', '2025-12-18', '2025', '81918369199', '81242944899', 'Jl. Amirullah No. 7, Maricaya Selatan, Mamajang, Makasssr, Sulawesi Selatan', 68, 'Belum Lulus'),
(140, 'D121251085', 'RAFIE RAMZI RAMADHAN HARDINUR', '2025-12-19', '2025', '81319962674', '82221799974', 'Jln Minasa Upa Raya 2 B10/33a, Minasa Upa, Rappocini, Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(141, 'D121251086', 'Mozes Javier Popang', '2025-12-20', '2025', '82193151686', '81342768744', 'Barana, Kel. Buntu Barana, Kec. Tikala, Kab. Toraja Utara, Prov. Sulawesi Selatan', 68, 'Belum Lulus'),
(142, 'D121251087', 'ANDI RADITYA AL FATTAH', '2025-12-21', '2025', '81245279574', '81938046497', 'Jl. Pesona Prima Griya Jl. Tamangapa Raya 3 No.38 M2, Bangkala, Kec. Manggala, Kota Makassar, Sulawesi Selatan 90235', 68, 'Belum Lulus'),
(143, 'D121251088', 'MUHAMMAD ZUHDY', '2025-12-22', '2025', '82271513806', '85241473360', 'Jalan Japing,Sunggumanai,Kecamatan Pattallassang, Kabupaten Gowa Sulawesi Tengah', 68, 'Belum Lulus'),
(144, 'D121251089', 'BRILLIANT TEGUH FEODRA MISALAYUK', '2025-12-23', '2025', '82395272175', '82198817930', 'Jl.Jeruk,RomangLompoa,Bontomarannu,Gowa,Sulawesi Selatan', 68, 'Belum Lulus'),
(145, 'D121251090', 'ANDI FARHAN ADAM', '2025-12-24', '2025', '85256861304', '81242189847', 'Perumnas Tibojong C.25 Kabupaten Bone Sulawesi Selatan', 68, 'Belum Lulus'),
(146, 'D121251091', 'NAURAH AL KHALISAH', '2025-12-25', '2025', '82271411794', '81355068183', 'BTN Bumi Lestari Blok A3 No 9, Kel. Kalebajeng, Kec. Bajeng, Kab. Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(147, 'D121251092', 'MUHAMMAD FAQIH', '2025-12-26', '2025', '81356280939', '85280835944', 'Royal Spring, Cluster Palm Spring K2/27, Jl. Tun Abdul Razak. Kel. Samata, Sungguminasa, Kec. Somba Opu, Kabupaten Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(148, 'D121251093', 'Siti Fauziah Muthia Fadhillah', '2025-12-27', '2025', '81341283138', '85255653803', 'Jl. Mawang Permai, Kelurahan Mawang, Kecamatan Somba Opu, Kabupaten Gowa, Provinsi Sulawesi Selatan.', 68, 'Belum Lulus'),
(149, 'D121251094', 'HAERUL ALGIFAR', '2025-12-28', '2025', '85183100185', '85225444669', 'Jalan Borong Sapiri, Kelurahan Bontomanai, Kecamatan Bontomarannu, Kabupaten Gowa', 68, 'Belum Lulus'),
(150, 'D121251095', 'Muh. Setiawan Pratama', '2025-12-29', '2025', '89515569822', '85394868971', 'Jl. Samping kiri kampus Unhas Gowa, Kel. Mawang, Kec. Somba Opu, Kab. Gowa, Prov. Sulawesi Selatan.', 68, 'Belum Lulus'),
(151, 'D121251096', 'BERLIANA MULYA PUTRI', '2025-12-30', '2025', '85753661804', '81278429466', 'Jalan cendana, Desa Romang Lompoa, Kec.Bontomarannu, Kab.Gowa, Provinsi Sulawesi Selatan', 68, 'Belum Lulus'),
(152, 'D121251097', 'Mufidah Aliyah Mahmudin', '2025-12-31', '2025', '82195733384', '82189818480', 'JL.Halimun no.53 Bukit Baruga', 68, 'Belum Lulus'),
(153, 'D121251098', 'Raihan Hidayat Irwan', '2026-01-01', '2025', '85657224997', '81317199555', 'minasaupa blok f no 11', 68, 'Belum Lulus'),
(154, 'D121251099', 'HUSNUL MAWADDAH', '2026-01-02', '2025', '85342725962', '81342444595', 'Jl.poros malino Kompl Griya Resky Abadi Blok D/12A, kel.Mawang, kec.Sombaopu, Kabupaten Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(155, 'D121251100', 'Damai Satrio', '2026-01-03', '2025', '85823314930', '81341747634', 'pondok anbiana, RF2G+3JV, Paccinongang, Kec. Somba Opu, Kabupaten Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(156, 'D121251101', 'MUH. NURIHSAN ANUGRAH', '2026-01-04', '2025', '85180853833', '85242122007', 'BTN Restika Indah Gowa Blok E2/31. Kelurahan Tete Batu Kecamatan Pallangga Kab. Gowa Prov. Sulawesi Selatan', 68, 'Belum Lulus'),
(157, 'D121251102', 'GERYA RAHIMA RAMADANI', '2026-01-05', '2025', '82396437009', '82345741666', 'Jl. Borong, Desa Borong, Kecamatan Manggala, Kota Makassar, Provinsi Sulawesi Selatan', 68, 'Belum Lulus'),
(158, 'D121251103', 'MUH. SHOFWAN ARRAFFI RABBANI', '2026-01-06', '2025', '81292598426', '82129034942', 'Jl.Goa Ria, Kel.Laikang, Kec.Biringkanaya, Kota Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(159, 'D121251104', 'Muh. Aditya', '2026-01-07', '2025', '82296581316', '82193201663', 'Jl. Malino, Borongloe, Bontomarannu, Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(160, 'D121251105', 'MUHAMMAD ZACKY RAMADHANA SY', '2026-01-08', '2025', '81342478967', '82188273289', 'Jln. Perum. Bukit khatulistiwa 2 blok C3/11, kelurahan sudiang, kec.biringkanaya, kota Makassar', 68, 'Belum Lulus'),
(161, 'D121251106', 'DEWI SYAFIRA AL MUKNI', '2026-01-09', '2025', '85600714580', '82347495599', 'Jalan mesjid raya lorong 108 A, kecamatan bontoala, kota makassar, sulawesi selatan', 68, 'Belum Lulus'),
(162, 'D121251107', 'FARRAS DHAU ATHAYA', '2026-01-10', '2025', '82192030000', '8114100019', 'jalan geologi blok D NO.160, biring romang, manggala, makassar, sulawesi selatan', 68, 'Belum Lulus'),
(163, 'D121251108', 'M. Dafansyah Putra Sudirman', '2026-01-11', '2025', '87823326841', '85255630444', 'perumahan fakultas teknik, blok C no.3', 68, 'Belum Lulus'),
(164, 'D121251109', 'ANDI SITI NUR FADHILA MALIK', '2026-01-12', '2025', '85394176302', '85696444442', 'Dusun Talle, Desa Bonto Tappalang, kec.Tompobulu, kab.Bantaeng, Sulawesi Selatan', 68, 'Belum Lulus'),
(165, 'D121251110', 'BELLA LORENSA MANGORI', '2026-01-13', '2025', '82273910528', '81242786375', 'Jl. Kelapa, Borongloe, Bontomarannu, Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(166, 'D121251111', 'SYAHRUL JIHAD RABBANI', '2026-01-14', '2025', '85397039871', '81242135566', 'Jln manggis, kecamatan Bontomarannu, kabupaten Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(167, 'D121251112', 'ATHIYAH LATHIFA KHAERANA', '2026-01-15', '2025', '82196738887', '81355527859', 'Jalan Bakti no. 22, Kel. Tamamaung, Kec. Panakkukang, Kota Makassar, Sulawesi Selatan', 68, 'Belum Lulus'),
(168, 'D121251113', 'ARUNG SAMUDERA PRATAMA', '2026-01-16', '2025', '89530785771', '81355538853', 'QFCX+4CC, Mawang, Kec. Somba Opu, Kabupaten Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(169, 'D121251114', 'ASHAQ FAUZIL', '2026-01-17', '2025', '87715642944', '85345745355', 'Jl.Malino, Borongloe, Bontomarannu, Gowa, Sulawesi Selatan', 68, 'Belum Lulus'),
(170, 'D121251115', 'Samuel Kinawa Nababan', '2026-01-18', '2025', '81258389608', '81355830712', 'Btp', 68, 'Belum Lulus'),
(171, 'D121251116', 'Asyraf Zahid Alqarni Nasrianto', '2026-01-19', '2025', '81218183897', '85656637777', 'Jln. Mawar no 17', 68, 'Belum Lulus'),
(172, 'D121251117', 'AGUNG MARVIN PALITA', '2026-01-20', '2025', '82193971344', '8124250195', 'Perumahan Griya Daya permai blok A2/3 / Paccerakkang/Berua/biringkanaya/Makassar/- /Sulawesi Selatan', 68, 'Belum Lulus'),
(173, 'D121251118', 'NADIYAH SOSIALITYA LATIF', '2026-01-21', '2025', '82132356997', '81354384445', 'raf\'arkost, ramang lompoa, bontomarannu, maros, sulawesi selatan', 68, 'Belum Lulus'),
(174, 'D121251119', 'QAYLA AZ-ZAHRA ANSYAR', '2026-01-22', '2025', '89608810841', '85299320898', 'JI. Borong Raya Baru 3, Batua, Kec. Manggala, Kota\r\nMakassar, Sulawesi Selatan 90233 (lorong 3, nomor\r\nЗА)', 68, 'Belum Lulus'),
(175, 'D121251120', 'Selin Febri Meirina', '2026-01-23', '2025', '81349143192', '81349143190', 'Jl. DR. Wahidin Sudirohusodo, Batangkaluku, Kec. Somba Opu, Kab. Gowa', 68, 'Belum Lulus'),
(176, 'D121251121', 'Nursyafika', '2026-01-24', '2025', '81271615135', '85349657669', 'Jln poros STTP Gowa Kelurahan Romanglompoa kecamatan Bontomarannu kabupaten Gowa', 68, 'Belum Lulus'),
(177, 'D121251122', 'Muhammad Aqil Muflih Khair', '2026-01-25', '2025', '811500049', '811500039', 'JL Dg.ramang perum Griya Mulya Asri 4 blok c/17', 68, 'Belum Lulus'),
(178, 'D121251124', 'REFAN SUKINO', '2026-01-26', '2025', '82346179923', '81342060214', 'Jl porors malino, kelurahan borong loe, kecamatan Bonto Marannu, kabupaten Gowa, Sulawesi selatan', 68, 'Belum Lulus'),
(179, 'D121251125', 'RIFDHA ZAHRANI', NULL, '2025', '87785405414', '87736996597', 'JL. KEPALA, BORONGLOE, GOWA', 68, 'Belum Lulus'),
(180, 'D121241001', 'MOHAMAD ALIEF NAUVAL MOHI', '2006-11-12', '2024', '082346469108', '085394497331', 'Pondok Sulmi, Jl. Mahoni No.64, Romang Lompoa, Kec. Bontomarannu, Kabupaten Gowa, Sulawesi Selatan', 59, 'Belum Lulus'),
(181, 'D121241019', 'MUHAMMAD RANDY MUFLIH', '2006-05-10', '2024', '081998201039', '08124257360', 'Jl. Amirullah No. 21', 59, 'Belum Lulus'),
(182, 'D121241037', 'Muh. Naufal Aisy Afrah B', '2007-03-31', '2024', '082195234751', '085342458203', 'Timur Fakultas Teknik Berbatasan dengan pagar, Borongloe, Kec. Bontomarannu, Kabupaten Gowa, Sulawesi Selatan 92171', 59, 'Belum Lulus'),
(183, 'D121241091', 'Andika Fauzan Sunarko', '2006-06-23', '2024', '087809531511', '08124134923', 'Kompleks IDI Ap Pettarani Blok GA6/2, Masale, Panakkukang, Makassar City, South Sulawesi 90231', 53, 'Belum Lulus'),
(184, 'D121241002', 'NADYA KEZIA GOERGINA SHALLOM TOBAN', '2005-07-16', '2024', '08114132005', '08114556615', 'Kost Vira, Jl. Malino, Pakatto, Kec. Bontomarannu, Kabupaten Gowa, Sulawesi Selatan', 53, 'Belum Lulus'),
(185, 'D121241020', 'Adelia Fachrani', '2005-12-24', '2024', '085259082676', '081355877873', 'Jl. Jeruk, Kelurahan Romang Lompoa, Kec. Bontomarannu, Kab. Gowa, Provinsi Sulawesi Selatan', 53, 'Belum Lulus'),
(186, 'D121241056', 'ADIN RAFI FAHREZI', '2006-06-06', '2024', '089505933943', '085340097936', 'Jl. Sawo No. 9, Moncongloe Lappara, Moncongloe, Maros, Sulawesi Selatan', 53, 'Belum Lulus'),
(187, 'D121241087', 'SABRUN RIFQI AHMAD', '2006-09-17', '2024', '085156005206', '085340425841', 'Jalan Tidung 4 Setapak 7 No. 158, Kec. Rappocini, Kota Makassar, Prov. Sulawesi Selatan', 65, 'Belum Lulus'),
(188, 'D121241014', 'MUHAMMAD NAZWAR', '2005-11-15', '2024', '089526661842', '085256507928', 'BTP Blok AB 126, Jalan Bumi Tamalanrea Permai, Kelurahan Buntusu, Kecamatan Tamalanrea, Kota Makassar, Sulawesi Selatan', 65, 'Belum Lulus'),
(189, 'D121241068', 'MUHAMMAD ZAKY SYAHFADIL ASSHIDIQ', '2006-01-10', '2024', '0895394165678', '082191277156', 'Jalan Keindahan 9, Buntusu, Tamalanrea, Kota Makassar, Sulawesi Selatan', 65, 'Belum Lulus'),
(190, 'D121241086', 'Intan', '2006-07-04', '2024', '081257739786', '01255492364', 'Asrama Teknik Unhas', 65, 'Belum Lulus'),
(191, 'D121241110', 'HANZALAHNUR SOLIKHIN', '2006-09-15', '2024', '089531166656', '082148990233', 'Jl. Mahoni, Romang Lompoa, Kec.Bomtomarannu, Kabupaten Gowa, Sulawesi Selatan', 56, 'Belum Lulus'),
(192, 'D121241003', 'SITI NURAULIYA', '2005-08-15', '2024', '082194520601', '085204212407', 'Jalan Kelapa, Kel. Romang Lompoa. Kec. Bontomarannu, Kab. Gowa, Sulawesi Selatan', 56, 'Belum Lulus'),
(193, 'D121241039', 'ZAKY AHMAD GHUFRAN AZUZ', '2006-02-25', '2024', '082239113231', '085244357707', 'Jl. Malino, Mawang, Kec. Somba Opu, Kabupaten Gowa, Sulawesi Selatan 92111', 50, 'Belum Lulus'),
(194, 'D121241009', 'M. Yusuf Irawan Aksa', '2006-01-12', '2024', '0895340725417', '082293595599', 'Jalan sultan alauddin raya no 27b, kelurahan magasa kecamatan tamalate, kota makassar sulawesi selatan', 50, 'Belum Lulus'),
(195, 'D121241027', 'ANDI ALLISYA MICHIKO REZKYSIA', '2007-02-01', '2024', '087760710904', '082193372916', 'Asrama Teknik Jalan Poros Malino Km. 6, Bontomarannu. Gowa, Sulawesi Selatan. 92171', 50, 'Belum Lulus'),
(196, 'D121241045', 'AHMAD NAUFALDY HASAN', '2006-07-24', '2024', '087755536676', '081241377110', 'Perumahan Permata Hijau Lestari, Jl. Hertasning Baru Blok P17/21, Kassi-Kassi, Kec. Rappocini, Kota Makassar, Sulawesi Selatan', 50, 'Belum Lulus'),
(197, 'D121241063', 'MUTHIAH ANNISA MASRI', '2006-04-28', '2024', '085299099196', '082293498472', 'Jalan Jeruk, Kel. Romanglompoa,Kec. Bontomarannu, Kabupaten Gowa, Sulawesi Selatan', 50, 'Belum Lulus'),
(198, 'D121241081', 'TRI DARUL NURUL PRATIWI', '2005-05-30', '2024', '082193427459', '085342884168', 'Jalan Kelapa, Kelurahan Romang Lompoa, Kec. Bontomarannu, Kab. Gowa, Sulawesi Selatan', 50, 'Belum Lulus'),
(199, 'D121241085', 'ANDI SUCI KHAIRUNNISA', '2006-07-30', '2024', '082253351492', '081242747389', 'Dusun Bulu-Bulu, Desa Mattampapole, Kec. Mallawa, Kab. Maros, Prov. Sulawesi Selatan', 52, 'Belum Lulus'),
(200, 'D121241008', 'Dita Ayodya Al Mira', '2005-12-26', '2024', '085179953450', '085298079999', 'Pondok Machiko, Jl. Jeruk, Romang Lompoa, Kec. Bontomarannu, Kab. Gowa, Prov. Sulawesi Selatan.', 52, 'Belum Lulus'),
(201, 'D121241026', 'PRISKALYANAWATI ALLORERUNG', '2007-04-20', '2024', '082311446490', '0895322481241', 'Asrama mahasiswa putri teknik unhas 3, Jl. malino, bontomarannu, kab.Gowa, Sulawesi Selatan', 52, 'Belum Lulus'),
(202, 'D121241041', 'MOH. ALHAJI PUTRA LEDE', '2006-01-23', '2024', '082271486157', '089504455930', 'Citra Bontomarannu Land D4/02', 66, 'Belum Lulus'),
(203, 'D121241024', 'RAYA DEFINZA NUR', '2007-07-18', '2024', '082339462495', '081355704905', 'Jln. Deppasawi no. 10 Rt. 01/ Rw. 07, Kel. Maccini Sombala, Kec. Tamalate, Kota Makassar', 55, 'Belum Lulus'),
(204, 'D121241042', 'NANDA RIZKY AULIA', '2006-07-18', '2024', '087864047601', '081354510702', 'Pondok Rafa Gowa, jln. jeruk, Romang Lompoa, Kec. Bontomarannu, Kabupaten Gowa, Sulawesi Selatan.', 55, 'Belum Lulus'),
(205, 'D121241078', 'ANNISA AYU ANGGRAINI', '2006-07-31', '2024', '085696698829', '082189128537', 'BTN Pelita Asri Blok U1.No1, Kel.Jene\'tallasa, Kec.Palangga, Kab.Gowa, Provinsi Sulawesi Selatan', 55, 'Belum Lulus'),
(206, 'D121241096', 'ZAKY SAFRAN ABIYYU FARRAS', '2005-10-16', '2024', '082251098360', '085396956876', 'Perumahan Maros Regency, Kelurahan Turikale, Kec. Turikale, Kabupaten Maros, Sulawesi Selatan', 67, 'Belum Lulus'),
(207, 'D121241077', 'MUH YUSUF MA\'RUF', '2007-03-10', '2024', '085258176493', '082346384815', 'Jl. A. Yani No. 27, Pongo, Wangi-Wangi Selatan, Kabupaten Wakatobi, Sulawesi Tenggara', 63, 'Belum Lulus'),
(208, 'D121241035', 'NURUL FAUZIAH MUSTAFA', '2007-02-20', '2024', '089527505849', '085253406901', 'asrama mahasiswa teknik putri 3, Kampus Fakultas Teknik – Universitas Hasanuddin, Jl. Poros Malino Km. 6, Romang Lompoa, Kec. Bontomarannu, Kabupaten Gowa, Sulawesi Selatan.', 63, 'Belum Lulus'),
(209, 'D121241071', 'GABRIEL TAN', '2006-01-05', '2024', '081247656609', '08124125977', 'Jl.Kandea 2 Lr.118A No.15, Bontoala Tua, Bontoala, Makassar, Sulawesi Selatan', 63, 'Belum Lulus'),
(210, 'D121241094', 'FAIZ FATHAN AVERILL', '2006-04-12', '2024', '081231571301', '081944078888', 'Citra Garden Gowa Blok F6/17, Jl. Yusuf Bauty, Paccinongang, Kec. Somba Opu, Kabupaten Gowa, Sulawesi Selatan', 49, 'Belum Lulus'),
(211, 'D121241007', 'ALIA', '2005-06-08', '2024', '082296349914', '081347349300', 'Lorong Perumahan Teknik, Mawang, Kec. Somba Opu, Kabupaten Gowa, Sulawesi Selatan', 49, 'Belum Lulus'),
(212, 'D121241025', 'NAYLA SYAFIQAH', '2006-01-15', '2024', '085397322355', '082267001212', 'Jl. Daeng Tata 4, Gading Tata Residence No. 18, Kel Parangtambung, Kec Tamalate, Makassar, Sulawesi Selatan.', 49, 'Belum Lulus'),
(213, 'D121241043', 'IMTYAS QANITA RAHMAN', '2005-09-25', '2024', '085656178985', '081246105649', 'Jl Andi Mallombasang no 27 Sungguminasa Somba opu Gowa Sulawesi Selatan', 65, 'Belum Lulus'),
(214, 'D121241018', 'MUHAMMAD REVAN ALMER ALPHARED', '2006-04-03', '2024', '082219211191', '081241090813', 'Jl. Pendidikan, Kel. Rate-Rate, Kec. Tirawuta, Kab. Kolaka Timur, Prov. Sulawesi Tenggara', 65, 'Belum Lulus'),
(215, 'D121241036', 'AMIRAH DINAH AWLYANI', '2006-03-04', '2024', '082324000213', '085250507798', 'Bina Sarana Residence, Moncongloe Lappara, Kec. Pattallassang, Kabupaten Gowa, Sulawesi Selatan', 65, 'Belum Lulus'),
(216, 'D121241054', 'MUHAMMAD RHIZA ARRAZI', '2006-04-04', '2024', '087841511975', '085656252777', 'Jl. Kutacane 2 No. 7, Kelurahan Antang, Kecamatan Manggala, Kota Makassar, Provinsi Sulawesi Selatan', 65, 'Belum Lulus'),
(217, 'D121241072', 'NABILA AZZAHRA', '2006-04-17', '2024', '082225515866', '085241675801', 'Jl. jeruk, romang lompoa, Kec. Bontomarannu, Kabupaten Gowa, Sulawesi Selatan', 65, 'Belum Lulus'),
(218, 'D121241108', 'CRISTIKO ESTERANTO', '2006-05-14', '2024', '082268087223', '082152624817', 'Pondok Syafikah, Jln. Poros STTP Gowa, Kelurahan Romang Lompoa, Kecamatan Bontomarannu, Kabupaten Gowa, Sulawesi Selatan', 65, 'Belum Lulus'),
(219, 'D121241111', 'RAFEYFAH NAJMI ASYLAH', '2006-05-09', '2024', '0882020328020', '08114615778', 'Perumahan Grand Aroepala Blok A No. 39, Jalan Tamangapa Raya, Kelurahan Tamangapa, Kecamatan Manggala, Kota Makassar, Provinsi Sulawesi Selatan', 65, 'Belum Lulus'),
(220, 'D121241104', 'ANISAH RAIHANAH AMAR', '2006-05-31', '2024', '082232409889', '082347700313', 'Jalan Pasar Sentral, Kelurahan Lapakung, Kecamatan Lalabata, Kabupaten Soppeng, Sulawesi Selatan', 68, 'Belum Lulus'),
(221, 'D121241080', 'ANDI NURUL ALIYAH HARIS', '2006-02-05', '2024', '085967125562', '081241793233', 'Nusa Tamalanrea Indah Blok OC/7, Jalan Perintis Kemerdekaan, Kapasa, Kota Makassar, Sulawesi Selatan', 52, 'Belum Lulus'),
(222, 'D121241044', 'HENIEL PUTRI TANGKO RAMBA PADANG', '2006-03-05', '2024', '082285147707', '08117050750', 'Jln Poros Malino, Borongloe, Bontomarannu, Kabupaten Gowa, Sulawesi Selatan', 52, 'Belum Lulus'),
(223, 'D121241097', 'MUHAMMAD ALIF NAUFAL FATIN', '2005-12-05', '2024', '089677098141', '081258823722', 'Perumahan Puri Diva Istanbul, Jalan Tun Abdul Razak Blok B6 No. 1, Paccinongang, Somba Opu (Upu) SOMBA OPU (UPU), KAB. GOWA, SULAWESI SELATAN, ID 92111', 49, 'Belum Lulus'),
(224, 'D121241050', 'AULIA DWINATASHA LUBIS', '2006-03-12', '2024', '082323742165', '085299579166', 'Griya Antang Harapan blok E/16, Tamangapa, Kec. Manggala, Kota Makassar, Sulawesi Selatan', 65, 'Belum Lulus'),
(225, 'D121241021', 'MUH. RIQBAL', '2006-07-17', '2024', '08978273735', '088705825473', 'Kost Al-Geiba, Jalan Malino, Romang Lompoa, Bontomarannu, Kabupaten Gowa, Sulawesi Selatan', 56, 'Belum Lulus'),
(226, 'D121241074', 'AINUN JARIAH', '2005-02-28', '2024', '082292891536', '082158714377', 'Asrama Mahasiswa Teknik Putri 3', 61, 'Belum Lulus'),
(227, 'D121241015', 'Aysar Afdhillah Akbar', '2006-09-13', '2024', '085241664748', '082195044448', 'Jalan Btn MinasaUpa, kelurahan Rappocini kecamatan Gunung Sari, Kota Makassar', 61, 'Belum Lulus'),
(228, 'D121241069', 'RYANDI PUTRA ANGGARA', '2006-05-29', '2024', '082248910673', '082199059767', 'Jalan Perjanjian Bongaya, Perumahan The Flower Cape Blok D Nomor 1, RT 02 RW 02, Kelurahan Barombong, Kecamatan Tamalate, Kode Pos 90225.\r\n', 61, 'Belum Lulus'),
(229, 'D121241099', 'NAHDAH FAUZIAH CHAIDIR', '2006-06-05', '2024', '082195551302', '082190959464', 'Komp. Agraria Blok G No.4, Karunrung, Rappocini, Kota Makassar, Sulawesi Selatan', 57, 'Belum Lulus'),
(230, 'D121241013', 'AISHA AZQIFAH', '2006-07-02', '2024', '082188182375', '085246196676', 'Jl. Pangeran Diponegoro, RT. 32 No. 30, Kel. Sebengkok, Kec. Tarakan Tengah, Tarakan, Kalimantan Utara', 57, 'Belum Lulus'),
(231, 'D121241049', 'WINNY GRACIA TANDIPADA', '2006-06-14', '2024', '081247434899', '081344249956', 'BTP Cluster Bawakaraeng blok ab.8, Tamalanrea, Kec. Tamalanrea, Kota Makassar, Sulawesi Selatan 90245', 57, 'Belum Lulus'),
(232, 'D121241031', 'A. TYAS NUR ATDA', '2006-05-27', '2024', '081341691095', '08124007183', 'Puri Taman Sari blok C 8 No. 18, KASSI-KASSI, RAPPOCINI, KOTA MAKASSAR, SULAWESI SELATAN', 57, 'Belum Lulus'),
(233, 'D121241012', 'MUH. TSAQIF AUSAF', '2005-01-29', '2024', '081243311285', '081355127616', 'Jalan Sultan Alauddin No. 218, Mangasa, Tamalate, Kota Makassar, Sulawesi Selatan', 48, 'Belum Lulus'),
(234, 'D121241030', 'ANDI ROSIQAH SALSABILA', '2005-01-08', '2024', '081243670265', '085210339218', 'Jalan Kemakmuran Atapange, Desa Rumpia, Kecamatan Majauleng, Kabupaten Wajo, Provinsi Sulawesi Selatan', 48, 'Belum Lulus'),
(235, 'D121241084', 'Muhammad Ihlasul Amal', '2006-04-11', '2024', '08525662558', '082395758335', 'Jl. Bogenfil, kel. Kayumeraj, kec. Ternate selatan, kota ternate, Maluku utara', 66, 'Belum Lulus'),
(236, 'D121241060', 'MUHAMMAD FADHIL RAZAK', '2025-07-18', '2024', '082346345147', '082192164966', 'CAILE, BULUKUMBA / MAKASSAR NHP, BTP BLOCK C2/6', 55, 'Belum Lulus'),
(237, 'D121241095', 'Gracia Aurelya', '2006-08-16', '2024', '081211112116', '082192333800', 'Jalan Sangir No 16A, Kecamatan Wajo, Sulawesi Selatan', 62, 'Belum Lulus'),
(238, 'D121241016', 'SITI NURFADILLAH KHAERINA', '2005-02-01', '2024', '088705867482', '088258173894', 'Jl. Endang No.46, Malino, Kec. Tinggimoncong, Kab. Gowa, Sulawesi Selatan.', 62, 'Belum Lulus'),
(239, 'D121241034', 'WAHDINI AWWALIAH', '2005-09-14', '2024', '085346301918', '081342921353', 'BTN Andi Tonro Permai Gowa Blok D5D No. 7, Kel. Tombolo, Kec. Somba Opu, Kab. Gowa, Prov. Sulawesi Selatan', 62, 'Belum Lulus'),
(240, 'D121241052', 'ELOK HUMAIRO\'', '2005-03-20', '2024', '082345351533', '085175330760', 'Asrama Teknik (Ramtek 3) putri Fakultas Teknik Universitas Hasanuddin, Kab. Gowa', 62, 'Belum Lulus'),
(241, 'D121241088', 'ANDI MUH. DAFFA’ DERMAWAN', '2006-11-03', '2024', '082317722081', '082114601887', 'Jl. Kenari, Romang Lompoa, Kec. Bontomarannu, Kabupaten Gowa, Sulawesi Selatan', 62, 'Belum Lulus'),
(242, 'D121241106', 'ANDI MUHAMMAD NAUFAL AFIF ERZA', '2005-10-06', '2024', '087817172059', '085282700588', 'JL KELAPA GADING KELURAHAN BUMI HARAPAN KECAMATAN BACUKIKI BARAT KOTA PAREPARE PROVINSI SULAWESI SELATAN', 60, 'Belum Lulus'),
(243, 'D121241107', 'AHMAD FAIZUR RAHMAN', '2005-04-01', '2024', '0895802904569', '081342952505', 'Jalan taman sudiang indah M1/8', 58, 'Belum Lulus'),
(244, 'D121241082', 'Zalsabila Tun Nuraodiah Nurdin', '2006-03-06', '2024', '089680762251', '085796654880', 'kompleks Pemda blok B1 no 17, kelurahan bangkala, kecamatan Manggala, kota Makassar, provinsi Sulawesi Selatan', 58, 'Belum Lulus'),
(245, 'D121241100', 'Andi Habibullah Masnawy', '2005-06-04', '2024', '08114141065', '08114604389', 'Komp. Grand Aroepala No.T/10, Jl. Tamangapa Raya, Tamangapa, Kec. Manggala, Kota Makassar, Sulawesi Selatan 90235', 54, 'Belum Lulus'),
(246, 'D121241047', 'REYVANDI PANCA RAGLY', '2006-05-21', '2024', '081242388152', '081242135533', 'Jl. Baji Gau III No.16, Kelurahan Baji Mappakasunggu, Kecamatan Mamajang, Kota Makassar, Provinsi Sulawesi Selatan', 54, 'Belum Lulus'),
(247, 'D121241109', 'MUHAMMAD FAIQ FADHLUL AZIZ', '2006-03-13', '2024', '081245930605', '08113661172', 'jl. Tun Abdul Rasak, perumahan graha lestari Blok D4 No. 1, Bangkala, Manggala, Kota Makassar, Sulawesi Selatan', 51, 'Belum Lulus'),
(248, 'D121241022', 'KELVIN WIJAYA', '2005-12-14', '2024', '089635762282', '08114699991', 'Jalan syech yusuf, kelurahan katangka, kecamatan somba opu, gowa, sulawesi selatan', 51, 'Belum Lulus'),
(249, 'D121241040', 'MUTIARA', '2006-01-04', '2024', '087750814557', '85212211438', 'Bukit Hartaco Indah BLK 3E no 3, Sudiang Raya, Biringkanaya, Makassar, Sulawesi Selatan', 51, 'Belum Lulus'),
(250, 'D121241058', 'M. WILDAN HUMAIDI S. BUDI', '2006-05-07', '2024', '081242055367', '081355895508', 'Perdos Unhas Tamalanrea Blok AC Lama No. 17, Kelurahan Tamalanrea jaya, Kecamatan Tamalanrea, Kota Makassar, Provinsi Sulawesi Selatan', 51, 'Belum Lulus'),
(251, 'D121241076', 'Amar Rafii Ansariadi', '2006-09-30', '2024', '082393442272', '082196008885', 'Jl. Ronald Rose Blok R36A, Tamalanrea Jaya, Tamalanrea, Makassar, Sulawesi Selatan', 51, 'Belum Lulus'),
(252, 'D121241004', 'HASRULLAH', '2005-06-15', '2024', '082393684423', '085396060906', 'Jl.muhajirin no 9 antang, kec.manggala, makassar', 51, 'Belum Lulus'),
(253, 'D121242098', 'GIZALDA RISQIA KIRANI SUBEHANG', '2006-05-08', '2024', '082139063802', '081216340158', 'Perumahan Fakultas Teknik B/56 Kab. Gowa Sulawesi Selatan', 52, 'Belum Lulus'),
(254, 'D121241032', 'MUHAMMAD AN’AMULLAH ABDUSSHABUUR', '2006-03-29', '2024', '088804009496', '08114131549', 'Jl. Pendidikan III, D2/17, Kelurahan Tidung, Kecamatan Rappocini, Kota Makassar, Provinsi Sulawesi Selatan', 65, 'Belum Lulus'),
(255, 'D121241064', 'Reinheart Silalong Alinan', '2006-06-15', '2024', '085179821506', '087810932249', 'Jalan Haji Kalla II Lorong Firdaus, Panaikang, Panakkukang, Makassar, Sulawesi Selatan', 58, 'Belum Lulus'),
(256, 'D121241011', 'Muhammad Fajar Rezki Ramadhan', '2005-06-07', '2024', '082248947669', '08124004814', 'Villa Mutiara Hijau XXI No.8, Kel. Bulurokeng, Kec. Biringkanaya, Kota Makassar, Sulawesi Selatan.', 54, 'Belum Lulus'),
(257, 'D121241070', 'I KOMANG DUWIPA', '2006-09-02', '2024', '081341252403', '081355259369', 'Perumahan Cluster Berlian Permai Blok B/8, Jalan Tamangapa Raya V, Kelurahan Tamangapa, Kecamatan Manggala, kota Makassar, Sulawesi selatan, 90235', 62, 'Belum Lulus'),
(258, 'D121241092', 'ANISA SRI REJEKI POBELA', '2007-01-10', '2024', '089513257862', '0895326641321', 'Rukost Griya madani, Depan Teknik Unhas Gowa, Jl. Mahoni No, 64, Romang Lompoa, Bontomarannu, Kabupaten Gowa, Sulawesi Selatan (92171)', 53, 'Belum Lulus'),
(259, 'D121241023', 'AHMAD NUR ALIM', '2006-01-22', '2024', '082248117812', '085341480779', 'BTN Pesona Taman Marwah, Jl. Dg. Mangimpung, Kel. Manding, Kec. Polewali, Kab. Polewali Mandar, Sulawesi Barat\r\n\r\n', 66, 'Belum Lulus'),
(260, 'D121241067', 'AHMAD DZAKY', '2006-05-26', '2024', '0895805065288', '082157519612', 'Jln Zamrud BTN Poleindah Mas, darma, Polewali, Polewali Mandar, Sulawesi Barat', 57, 'Belum Lulus'),
(261, 'D121241033', 'RAJA AFRADDIAZ IRLUVNI DUSE', '2006-07-04', '2024', '081342341630', '081385712355', 'Perumahan Bukit Baruga, Cluster Bali Thailand, Jalan Kuta III No. 10, Kelurahan Antang, Kecamatan Manggala, Kota Makassar, Sulawesi Selatan', 61, 'Belum Lulus');

-- --------------------------------------------------------

--
-- Table structure for table `mahasiswa_matakuliah`
--

CREATE TABLE `mahasiswa_matakuliah` (
  `mahasiswa_id` int(11) NOT NULL,
  `matakuliah_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `mahasiswa_matakuliah`
--

INSERT INTO `mahasiswa_matakuliah` (`mahasiswa_id`, `matakuliah_id`) VALUES
(261, 31),
(261, 32),
(261, 33),
(261, 84),
(261, 115),
(261, 116),
(261, 118);

-- --------------------------------------------------------

--
-- Table structure for table `matakuliah`
--

CREATE TABLE `matakuliah` (
  `id` int(11) NOT NULL,
  `kode_mk` varchar(20) DEFAULT NULL,
  `nama_mk` varchar(100) NOT NULL,
  `sks` int(11) NOT NULL,
  `kurikulum` year(4) DEFAULT NULL,
  `kategori_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `matakuliah`
--

INSERT INTO `matakuliah` (`id`, `kode_mk`, `nama_mk`, `sks`, `kurikulum`, `kategori_id`) VALUES
(31, '23H01110103', '	Matematika Dasar I', 3, '2023', 1),
(32, '23U01110802', 'Pendidikan Kewarganegaraan	', 2, '2023', 1),
(33, '23U01111102', 'Bahasa Inggris', 2, '2023', 1),
(34, '23U01111002', 'Wawasan Budaya dan IPTEKS BMI', 2, '2023', 1),
(35, '23D12110102', 'Pengantar Teknologi Informasi', 2, '2023', 1),
(36, '23D12110203', 'Dasar Pemrograman Komputer', 3, '2023', 1),
(37, '23D12110303', 'Sistem Digital', 3, '2023', 1),
(38, '23D12110403', 'Dasar Listrik dan Elektronika', 3, '2023', 1),
(39, '23U01110102', 'Pendidikan Agama Islam', 2, '2023', 1),
(40, '23U01110202', 'Pendidikan Agama Katolik', 2, '2023', 1),
(41, '23U01110302', 'Pendidikan Agama Protestan', 2, '2023', 1),
(42, '23U01110402', 'Pendidikan Agama Hindu', 2, '2023', 1),
(43, '23U01110502', 'Pendidikan Agama Budha', 2, '2023', 1),
(44, '23U01110602', 'Pendidikan Agama Konghucu', 2, '2023', 1),
(45, '23H01110303', 'Matematika Dasar II', 3, '2023', 1),
(46, '23U01110702', 'Pancasila', 2, '2023', 1),
(47, '23U01110902', 'Bahasa Indonesia', 2, '2023', 1),
(48, '23D12110503', 'Matematika Diskrit', 3, '2023', 1),
(49, '23D12110604', 'Algoritma dan Struktur Data', 4, '2023', 1),
(50, '23D12110702', 'Dasar Multimedia', 2, '2023', 1),
(51, '23D12110802', 'Interaksi Manusia dan Komputer', 2, '2023', 1),
(52, '23D12120103', 'Aljabar Linear', 3, '2023', 1),
(53, '23D12120202', 'Basis Data', 2, '2023', 1),
(54, '23D12120303', 'Arsitektur dan Organisasi Komputer', 3, '2023', 1),
(55, '23D12120403', 'Pemrograman Berorientasi Obyek', 3, '2023', 1),
(56, '23D12120503', 'Kecerdasan Buatan', 3, '2023', 1),
(57, '23D12120602', 'Teori Bahasa dan Otomata', 2, '2023', 1),
(58, '23D12120702', 'Pemrograman Script', 2, '2023', 1),
(59, '23D12120803', 'Probabilitas dan Statistika', 3, '2023', 1),
(60, '23D12120902', 'Manajemen Basis Data', 2, '2023', 1),
(61, '23D12121003', 'Metode Komputasi Numerik', 3, '2023', 1),
(62, '23D12121103', 'Sistem Operasi', 3, '2023', 1),
(63, '23D12121203', 'Rekayasa Perangkat Lunak', 3, '2023', 1),
(64, '23D12121303', 'Keamanan Digital', 3, '2023', 1),
(65, '23D12121403', 'Jaringan Komputer', 3, '2023', 1),
(66, '23D12121503', 'Technopreneurship', 3, '2023', 1),
(67, '23D12130103', 'Pemrograman Web', 3, '2023', 1),
(68, '23D12130203', 'Pemrograman Mobile', 3, '2023', 1),
(69, '23D12130303', 'Metode Penelitian', 3, '2023', 1),
(70, '23D12130403', 'Pemodelan dan Simulasi', 3, '2023', 1),
(71, '23D12130502', 'Sistem Informasi', 2, '2023', 1),
(72, '23D12134004', 'Teknologi Virtualisasi dan Komputasi Awan', 4, '2023', 1),
(73, '23D12134104', 'Analisis Data', 4, '2023', 1),
(74, '23D12134204', 'Sistem Big Data', 4, '2023', 1),
(75, '23D12134304', 'Proyek RPL', 4, '2023', 1),
(76, '23D12134404', 'Visi Komputer', 4, '2023', 1),
(77, '23D12134504', 'Data Science', 4, '2023', 1),
(78, '23D12134604', 'Kecerdasan Buatan dan Robotika', 4, '2023', 1),
(79, '23D12134704', 'Sistem Tersemat', 4, '2023', 1),
(80, '23D12134804', 'Wireless Sensor Network', 4, '2023', 1),
(81, '23D12134904', 'Pemrograman Paralel', 4, '2023', 1),
(82, '23D12140102', 'Seminar Hasil', 2, '2023', 4),
(83, '23D12140204', 'Skripsi', 4, '2023', 5),
(84, 'KP01', 'Magang/Prakterk Kerja', 4, '2023', 3),
(85, 'KKN', 'KKN (Kuliah Kerja Nyata)', 4, '2023', 1),
(86, '23D12130602', 'Analisis Jejaring Sosial', 2, '2023', 2),
(87, '23D12130702', 'Animasi dan Pemodelan 3D', 2, '2023', 2),
(88, '23D12130802', 'Augmented Reality', 2, '2023', 2),
(89, '23D12130902', 'Bisnis IT', 2, '2023', 2),
(90, '23D12131002', 'Cyber Physical System', 2, '2023', 2),
(91, '23D12131102', 'Forensik Digital', 2, '2023', 2),
(92, '23D12131202', 'Grafika Komputer', 2, '2023', 2),
(93, '23D12131302', 'Jaringan Multimedia', 2, '2023', 2),
(94, '23D12131402', 'Kecerdasan Buatan Hybrid', 2, '2023', 2),
(95, '23D12131502', 'Komputasi Biomedik', 2, '2023', 2),
(96, '23D12131602', 'Komputasi GPU', 2, '2023', 2),
(97, '23D12131702', 'Komputasi Pervasive', 2, '2023', 2),
(98, '23D12131802', 'Komunikasi Antar Personal', 2, '2023', 2),
(99, '23D12131902', 'Kriptografi', 2, '2023', 2),
(100, '23D12132002', 'Manajemen Pengelolaan Teknologi Informasi', 2, '2023', 2),
(101, '23D12132102', 'Natural Language Processing', 2, '2023', 2),
(102, '23D12132202', 'Pemrograman Visual', 2, '2023', 2),
(103, '23D12132302', 'Pengkodean dan Kompresi', 2, '2023', 2),
(104, '23D12132402', 'Rekayasa Web', 2, '2023', 2),
(105, '23D12132502', 'Simulasi dan Game Komputer', 2, '2023', 2),
(106, '23D12132602', 'Sistem Enterprise', 2, '2023', 2),
(107, '23D12132702', 'Sistem Temu Kembali Informasi', 2, '2023', 2),
(108, '23D12132802', 'Sistem Transportasi Cerdas', 2, '2023', 2),
(109, '23D12132902', 'Teknologi Aplikasi Bergerak', 2, '2023', 2),
(110, '23D12133002', 'Teknologi Telekomunikasi', 2, '2023', 2),
(111, '23D12133102', 'Topik Khusus Cloud Computing', 2, '2023', 2),
(112, '23D12133202', 'Topik Khusus IoT', 2, '2023', 2),
(113, '23D12133302', 'Topik Khusus Jaringan Komputer', 2, '2023', 2),
(114, '23D12133402', 'Topik Khusus Kecerdasan Buatan', 2, '2023', 2),
(115, '23D12133502', 'Topik Khusus Rekayasa Perangkat Lunak', 2, '2023', 2),
(116, '23D12133602', 'Topik Khusus Sistem Komputer', 2, '2023', 2),
(117, '23D12133702', 'Sistem Terdistribusi', 2, '2023', 2),
(118, '23D12133802', 'Topik Khusus Robotik', 2, '2023', 2),
(119, '23D12133902', 'Topik Khusus Big Data', 2, '2023', 2);

-- --------------------------------------------------------

--
-- Table structure for table `matakuliah_magang`
--

CREATE TABLE `matakuliah_magang` (
  `magang_id` int(11) NOT NULL,
  `matakuliah_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `matakuliah_magang`
--

INSERT INTO `matakuliah_magang` (`magang_id`, `matakuliah_id`) VALUES
(140, 31),
(140, 33);

-- --------------------------------------------------------

--
-- Table structure for table `skripsi`
--

CREATE TABLE `skripsi` (
  `id` int(11) NOT NULL,
  `mahasiswa_id` int(11) NOT NULL,
  `status` enum('belum_proposal','sudah_proposal','sudah_hasil','sudah_tutup') DEFAULT 'belum_proposal',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `skripsi`
--

INSERT INTO `skripsi` (`id`, `mahasiswa_id`, `status`, `created_at`, `updated_at`) VALUES
(8, 255, 'sudah_proposal', '2025-10-31 18:53:52', '2025-10-31 18:53:52'),
(9, 252, 'sudah_proposal', '2025-10-31 18:54:16', '2025-10-31 18:54:16'),
(11, 261, 'sudah_proposal', '2025-11-01 18:12:57', '2025-11-01 18:12:57');

-- --------------------------------------------------------

--
-- Table structure for table `skripsi_tahap`
--

CREATE TABLE `skripsi_tahap` (
  `id` int(11) NOT NULL,
  `skripsi_id` int(11) NOT NULL,
  `tahap` enum('proposal','hasil','tutup') NOT NULL,
  `judul` varchar(255) DEFAULT NULL,
  `tanggal` date DEFAULT NULL,
  `dosen_pembimbing_id` int(11) DEFAULT NULL,
  `dosen_penguji_1_id` int(11) DEFAULT NULL,
  `dosen_penguji_2_id` int(11) DEFAULT NULL,
  `matakuliah_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `skripsi_tahap`
--

INSERT INTO `skripsi_tahap` (`id`, `skripsi_id`, `tahap`, `judul`, `tanggal`, `dosen_pembimbing_id`, `dosen_penguji_1_id`, `dosen_penguji_2_id`, `matakuliah_id`) VALUES
(54, 8, 'proposal', 'Testing Judul', '2025-11-06', 67, 48, 49, NULL),
(55, 9, 'proposal', 'Testing Judul 2', '2025-11-26', 49, 55, 67, NULL),
(57, 11, 'proposal', 'Percobaan Penelitian', '2025-11-06', 49, 50, 53, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `ta`
--

CREATE TABLE `ta` (
  `id` int(11) NOT NULL,
  `mahasiswa_nim` varchar(20) NOT NULL,
  `status_ta` enum('Belum Proposal','Sudah Proposal','Seminar Hasil','Seminar Tutup') NOT NULL,
  `judul` text DEFAULT NULL,
  `tgl_seminar` datetime DEFAULT NULL,
  `dosen_penguji_id` int(11) DEFAULT NULL,
  `sk_path` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(20) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('super_admin','admin','dosen') NOT NULL,
  `dosen_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `password`, `role`, `dosen_id`) VALUES
(1, 'SuperAdmin', '$2b$10$Wbz1KOkYlZ0omL4B4sJxpeYNlWttxwD7iUC4h1FD7fJa2eK4G1cJ2', 'super_admin', NULL),
(27, 'Admin2', '$2b$10$o9SExEhx6qHgMeJtnK1I5eeLyPJT23quB7eSUxPXj8CMhk439sx0S', 'admin', NULL),
(29, 'Admin1', '$2b$10$.7kLkc4YYkiu/sOVjnWajOk9nJgjuVLiAjNc.f1RgaxeO.ivGuT5q', 'admin', NULL),
(58, '196404271989101002', '$2b$10$o5Vi2NXRODWDUd63eyBuW.H69/RwxCIwauCeWnHSUkccKiePJ4xEq', 'dosen', 48),
(59, '197507162002121004', '$2b$10$2oPxQHjQVMpkwdRLTlPAZumxBy8JLteSvzF8HWt9xvPKxN.K9aIDK', 'dosen', 49),
(60, '197309221999031001', '$2b$10$JF1KvmAzWc99JMxqu92xX.mhcBBREdhZbB3MNnJ1oFpIwO2iomOyO', 'dosen', 50),
(61, '197310101998021001', '$2b$10$WY8rKBxial89UAy0h2TxdORr/Xg4otk45s0AQbawOck5kQIZMprlu', 'dosen', 51),
(62, '196108131988112001', '$2b$10$ImfD6exZxV/8NbLDATz3wuhyJsDNa0kEKX4A4V5bHF7P88Ptg8gl.', 'dosen', 52),
(63, '197404262005011002', '$2b$10$sWJA7PnaGgcCydishePdwuRxf0/0N9XY2fjFKfp9ccNL2qU9KVdIK', 'dosen', 53),
(64, '197211142005012001', '$2b$10$oFlD1rG3R9L5cFAGED2h3eERCKEMhrEJHj9y3CO8eQlDKO7onYVCG', 'dosen', 54),
(65, '198202162008122001', '$2b$10$L3g4kub/g6xEPZtKAeWHpunq5bAKP4bygL3Q3BjR/Fs3WtMgFyr6C', 'dosen', 55),
(66, '197503132009121003', '$2b$10$HYEk1v/mixeks6f9kTotf.97PWghubNjEGlu5ALnqRgayKQc02K.u', 'dosen', 56),
(67, '198404032010121004', '$2b$10$1gxCUZgDg7XYsEb/pTKqMOegzCH27t7PAxn2ha76O03C7WaRJtAai', 'dosen', 57),
(68, '198310082012122003', '$2b$10$Q/n9hXA/cE0iMCWCouK08evJS3obZfRzYLQfAXq29D7neGUwoct1u', 'dosen', 58),
(69, '198305102014041001', '$2b$10$MWvkiwlKPpbpLnLHQ3EZV.a8ZJMKQV30nAPJG4xDGjNZbB5Yj3B3e', 'dosen', 59),
(70, '196007161987121002', '$2b$10$4K7i2tYJmnHjbQ8mgsq9r.d62qn.2SFjOXgCsh0ZLSAA7ksiYg7nW', 'dosen', 60),
(71, '199012012018074001', '$2b$10$Pu1RpNdDm8ZwgFhl.YtGkuAHQ/vV1oK6uAHCXdQPl5heVnMqIDvXm', 'dosen', 61),
(72, '199011282019043001', '$2b$10$vn4V.Iuv0iHURP8BDCwqkey11NE8qB2H1Ju8unbPCndAyIMvTc/vS', 'dosen', 62),
(73, '199405222022043001', '$2b$10$E3PbLpt0UKliE3uC5kkCS.9pUhIXJQpJg67v.EsSz9E53aB8RxRdW', 'dosen', 63),
(74, '198703092024124001', '$2b$10$YtW.nW/5uh3NG8Zdw5X4puPuvqVDCu3elbo2OMeYzSxpDhPFC3cc2', 'dosen', 64),
(75, '199106192024062002', '$2b$10$GZKkvQjVwL3JKL.hDdCUUe2nX/z3kduHvGbUHDfQWVFjQgf.ZiD76', 'dosen', 65),
(76, '199510262024123001', '$2b$10$h7tN/Tq9XYYKPOAVbX/.Xu6Uf9junMKolzWEVfVJ5bGVztyb2JWc.', 'dosen', 66),
(77, '199912242024124001', '$2b$10$AY6vGcar2IZHkIcE7g6kgut.lolDTzfuuNnlgrs6QgVpX42BuhqHe', 'dosen', 67),
(78, 'NON', '$2b$10$inVxlvm.iY1.Npgb2xMQ1eqS8OMh8PaAC8G8oq1ZCW5Mpn2ExhXrW', 'dosen', 68);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `dosen`
--
ALTER TABLE `dosen`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nip` (`nip`);

--
-- Indexes for table `kategori_matakuliah`
--
ALTER TABLE `kategori_matakuliah`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nama_kategori` (`nama_kategori`),
  ADD UNIQUE KEY `unique_nama_kategori` (`nama_kategori`);

--
-- Indexes for table `kp`
--
ALTER TABLE `kp`
  ADD PRIMARY KEY (`id`),
  ADD KEY `mahasiswa_id` (`mahasiswa_id`),
  ADD KEY `dosen_pembimbing_kp_id` (`dosen_pembimbing_kp_id`),
  ADD KEY `fk_matakuliah_id` (`matakuliah_id`);

--
-- Indexes for table `magang`
--
ALTER TABLE `magang`
  ADD PRIMARY KEY (`id`),
  ADD KEY `mahasiswa_id` (`mahasiswa_id`);

--
-- Indexes for table `mahasiswa`
--
ALTER TABLE `mahasiswa`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nim` (`nim`),
  ADD KEY `idx_mahasiswa_pa` (`dosen_pa_id`);

--
-- Indexes for table `mahasiswa_matakuliah`
--
ALTER TABLE `mahasiswa_matakuliah`
  ADD PRIMARY KEY (`mahasiswa_id`,`matakuliah_id`),
  ADD KEY `matakuliah_id` (`matakuliah_id`);

--
-- Indexes for table `matakuliah`
--
ALTER TABLE `matakuliah`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `kode_mk` (`kode_mk`),
  ADD KEY `kategori_id` (`kategori_id`);

--
-- Indexes for table `matakuliah_magang`
--
ALTER TABLE `matakuliah_magang`
  ADD PRIMARY KEY (`magang_id`,`matakuliah_id`),
  ADD KEY `matakuliah_id` (`matakuliah_id`);

--
-- Indexes for table `skripsi`
--
ALTER TABLE `skripsi`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `mahasiswa_id` (`mahasiswa_id`);

--
-- Indexes for table `skripsi_tahap`
--
ALTER TABLE `skripsi_tahap`
  ADD PRIMARY KEY (`id`),
  ADD KEY `skripsi_id` (`skripsi_id`),
  ADD KEY `matakuliah_id` (`matakuliah_id`),
  ADD KEY `dosen_pembimbing_id` (`dosen_pembimbing_id`),
  ADD KEY `dosen_penguji_1_id` (`dosen_penguji_1_id`),
  ADD KEY `dosen_penguji_2_id` (`dosen_penguji_2_id`);

--
-- Indexes for table `ta`
--
ALTER TABLE `ta`
  ADD PRIMARY KEY (`id`),
  ADD KEY `mahasiswa_nim` (`mahasiswa_nim`),
  ADD KEY `dosen_penguji_id` (`dosen_penguji_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD KEY `dosen_id` (`dosen_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `dosen`
--
ALTER TABLE `dosen`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=73;

--
-- AUTO_INCREMENT for table `kategori_matakuliah`
--
ALTER TABLE `kategori_matakuliah`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `kp`
--
ALTER TABLE `kp`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=43;

--
-- AUTO_INCREMENT for table `magang`
--
ALTER TABLE `magang`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=141;

--
-- AUTO_INCREMENT for table `mahasiswa`
--
ALTER TABLE `mahasiswa`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=264;

--
-- AUTO_INCREMENT for table `matakuliah`
--
ALTER TABLE `matakuliah`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=122;

--
-- AUTO_INCREMENT for table `skripsi`
--
ALTER TABLE `skripsi`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `skripsi_tahap`
--
ALTER TABLE `skripsi_tahap`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=58;

--
-- AUTO_INCREMENT for table `ta`
--
ALTER TABLE `ta`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=84;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `kp`
--
ALTER TABLE `kp`
  ADD CONSTRAINT `fk_matakuliah_id` FOREIGN KEY (`matakuliah_id`) REFERENCES `matakuliah` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `kp_ibfk_1` FOREIGN KEY (`mahasiswa_id`) REFERENCES `mahasiswa` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `kp_ibfk_2` FOREIGN KEY (`dosen_pembimbing_kp_id`) REFERENCES `dosen` (`id`);

--
-- Constraints for table `magang`
--
ALTER TABLE `magang`
  ADD CONSTRAINT `magang_ibfk_1` FOREIGN KEY (`mahasiswa_id`) REFERENCES `mahasiswa` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `mahasiswa`
--
ALTER TABLE `mahasiswa`
  ADD CONSTRAINT `mahasiswa_ibfk_1` FOREIGN KEY (`dosen_pa_id`) REFERENCES `dosen` (`id`);

--
-- Constraints for table `mahasiswa_matakuliah`
--
ALTER TABLE `mahasiswa_matakuliah`
  ADD CONSTRAINT `mahasiswa_matakuliah_ibfk_1` FOREIGN KEY (`mahasiswa_id`) REFERENCES `mahasiswa` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `mahasiswa_matakuliah_ibfk_2` FOREIGN KEY (`matakuliah_id`) REFERENCES `matakuliah` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `matakuliah`
--
ALTER TABLE `matakuliah`
  ADD CONSTRAINT `matakuliah_ibfk_1` FOREIGN KEY (`kategori_id`) REFERENCES `kategori_matakuliah` (`id`);

--
-- Constraints for table `matakuliah_magang`
--
ALTER TABLE `matakuliah_magang`
  ADD CONSTRAINT `matakuliah_magang_ibfk_1` FOREIGN KEY (`magang_id`) REFERENCES `magang` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `matakuliah_magang_ibfk_2` FOREIGN KEY (`matakuliah_id`) REFERENCES `matakuliah` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `skripsi`
--
ALTER TABLE `skripsi`
  ADD CONSTRAINT `skripsi_ibfk_1` FOREIGN KEY (`mahasiswa_id`) REFERENCES `mahasiswa` (`id`);

--
-- Constraints for table `skripsi_tahap`
--
ALTER TABLE `skripsi_tahap`
  ADD CONSTRAINT `skripsi_tahap_ibfk_1` FOREIGN KEY (`skripsi_id`) REFERENCES `skripsi` (`id`),
  ADD CONSTRAINT `skripsi_tahap_ibfk_2` FOREIGN KEY (`matakuliah_id`) REFERENCES `matakuliah` (`id`),
  ADD CONSTRAINT `skripsi_tahap_ibfk_3` FOREIGN KEY (`dosen_pembimbing_id`) REFERENCES `dosen` (`id`),
  ADD CONSTRAINT `skripsi_tahap_ibfk_4` FOREIGN KEY (`dosen_penguji_1_id`) REFERENCES `dosen` (`id`),
  ADD CONSTRAINT `skripsi_tahap_ibfk_5` FOREIGN KEY (`dosen_penguji_2_id`) REFERENCES `dosen` (`id`);

--
-- Constraints for table `ta`
--
ALTER TABLE `ta`
  ADD CONSTRAINT `ta_ibfk_1` FOREIGN KEY (`mahasiswa_nim`) REFERENCES `mahasiswa` (`nim`) ON DELETE CASCADE,
  ADD CONSTRAINT `ta_ibfk_2` FOREIGN KEY (`dosen_penguji_id`) REFERENCES `dosen` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_ibfk_1` FOREIGN KEY (`dosen_id`) REFERENCES `dosen` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
