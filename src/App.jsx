import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInWithCustomToken,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInAnonymously,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithCredential,
  linkWithPopup,
  EmailAuthProvider,
  linkWithCredential,
  signOut
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject
} from 'firebase/storage';
import {
  Briefcase,
  Building2,
  MapPin,
  ShieldCheck,
  Bell,
  FileText,
  ExternalLink,
  Plus,
  Search,
  Filter,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  User,
  Lock,
  Trash2,
  Download,
  Server,
  Calendar,
  Info,
  LogOut,
  LogIn,
  Database,
  Globe,
  RefreshCw,
  Award,
  Car,
  GraduationCap,
  Layers,
  Code2,
  Menu,
  X,
  BarChart3,
  Scale
} from 'lucide-react';

// ============================================================================
// FIREBASE BAŞLATMA (ZORUNLU KURALLARA UYGUN DIŞ TANIMLAMA)
// ============================================================================
const firebaseConfig = {
  apiKey: 'AIzaSyDhY3PsvK1_JG46aaLGa7JYpOSv-njOuLk',
  authDomain: 'ispusulam-18737.firebaseapp.com',
  projectId: 'ispusulam-18737',
  storageBucket: 'ispusulam-18737.firebasestorage.app',
  messagingSenderId: '41627161387',
  appId: '1:41627161387:web:723806fc5c6008cd3e6b6e',
  measurementId: 'G-MPYXRTTEGH'
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'ispusulam-18737';

let storage = null;
const storageInitError = 'Firebase Storage bu proje için Blaze faturalandırma hesabı gerektiriyor. Ücretli plana geçilmedi; dosya yükleme kapalı.';

// ============================================================================
// TÜRKİYE 81 İL RESMÎ KURUM VE BELEDİYE DİZİNİ (SAHTE VERİ İÇERMEZ)
// ============================================================================
const TURKEY_PROVINCES = [
  { plate: '01', name: 'Adana', region: 'Akdeniz', muniUrl: 'https://www.adana.bel.tr', govUrl: 'http://www.adana.gov.tr', tuikCode: 'TR621' },
  { plate: '02', name: 'Adıyaman', region: 'Güneydoğu Anadolu', muniUrl: 'https://www.adiyaman.bel.tr', govUrl: 'http://www.adiyaman.gov.tr', tuikCode: 'TRC12' },
  { plate: '03', name: 'Afyonkarahisar', region: 'Ege', muniUrl: 'https://www.afyon.bel.tr', govUrl: 'http://www.afyonkarahisar.gov.tr', tuikCode: 'TR332' },
  { plate: '04', name: 'Ağrı', region: 'Doğu Anadolu', muniUrl: 'https://www.agri.bel.tr', govUrl: 'http://www.agri.gov.tr', tuikCode: 'TRA21' },
  { plate: '05', name: 'Amasya', region: 'Karadeniz', muniUrl: 'https://amasya.bel.tr/duyurular', govUrl: 'http://www.amasya.gov.tr', tuikCode: 'TR834' },
  { plate: '06', name: 'Ankara', region: 'İç Anadolu', muniUrl: 'https://www.ankara.bel.tr', govUrl: 'http://www.ankara.gov.tr', tuikCode: 'TR510' },
  { plate: '07', name: 'Antalya', region: 'Akdeniz', muniUrl: 'https://www.antalya.bel.tr', govUrl: 'http://www.antalya.gov.tr', tuikCode: 'TR611' },
  { plate: '08', name: 'Artvin', region: 'Karadeniz', muniUrl: 'https://www.artvin.bel.tr', govUrl: 'http://www.artvin.gov.tr', tuikCode: 'TR905' },
  { plate: '09', name: 'Aydın', region: 'Ege', muniUrl: 'https://aydin.bel.tr/', govUrl: 'http://www.aydin.gov.tr', tuikCode: 'TR321' },
  { plate: '10', name: 'Balıkesir', region: 'Marmara', muniUrl: 'https://www.balikesir.bel.tr', govUrl: 'http://www.balikesir.gov.tr', tuikCode: 'TR221' },
  { plate: '11', name: 'Bilecik', region: 'Marmara', muniUrl: 'https://www.bilecik.bel.tr', govUrl: 'http://www.bilecik.gov.tr', tuikCode: 'TR413' },
  { plate: '12', name: 'Bingöl', region: 'Doğu Anadolu', muniUrl: 'https://bingol.bel.tr/tr', govUrl: 'http://www.bingol.gov.tr', tuikCode: 'TRB13' },
  { plate: '13', name: 'Bitlis', region: 'Doğu Anadolu', muniUrl: 'https://bitlis.bel.tr/', govUrl: 'http://www.bitlis.gov.tr', tuikCode: 'TRB23' },
  { plate: '14', name: 'Bolu', region: 'Karadeniz', muniUrl: 'https://www.bolu.bel.tr', govUrl: 'http://www.bolu.gov.tr', tuikCode: 'TR424' },
  { plate: '15', name: 'Burdur', region: 'Akdeniz', muniUrl: 'https://burdur.bel.tr', govUrl: 'http://www.burdur.gov.tr', tuikCode: 'TR613' },
  { plate: '16', name: 'Bursa', region: 'Marmara', muniUrl: 'https://www.bursa.bel.tr', govUrl: 'http://www.bursa.gov.tr', tuikCode: 'TR411' },
  { plate: '17', name: 'Çanakkale', region: 'Marmara', muniUrl: 'https://www.canakkale.bel.tr', govUrl: 'http://www.canakkale.gov.tr', tuikCode: 'TR222' },
  { plate: '18', name: 'Çankırı', region: 'İç Anadolu', muniUrl: 'https://www.cankiri.bel.tr', govUrl: 'http://www.cankiri.gov.tr', tuikCode: 'TR822' },
  { plate: '19', name: 'Çorum', region: 'Karadeniz', muniUrl: 'https://www.corum.bel.tr/', govUrl: 'http://www.corum.gov.tr', tuikCode: 'TR833' },
  { plate: '20', name: 'Denizli', region: 'Ege', muniUrl: 'https://www.denizli.bel.tr', govUrl: 'http://www.denizli.gov.tr', tuikCode: 'TR322' },
  { plate: '21', name: 'Diyarbakır', region: 'Güneydoğu Anadolu', muniUrl: 'https://www.diyarbakir.bel.tr', govUrl: 'http://www.diyarbakir.gov.tr', tuikCode: 'TRC21' },
  { plate: '22', name: 'Edirne', region: 'Marmara', muniUrl: 'https://www.edirne.bel.tr', govUrl: 'http://www.edirne.gov.tr', tuikCode: 'TR212' },
  { plate: '23', name: 'Elazığ', region: 'Doğu Anadolu', muniUrl: 'https://www.elazig.bel.tr/duyurular/', govUrl: 'http://www.elazig.gov.tr', tuikCode: 'TRB12' },
  { plate: '24', name: 'Erzincan', region: 'Doğu Anadolu', muniUrl: 'https://www.erzincan.bel.tr', govUrl: 'http://www.erzincan.gov.tr', tuikCode: 'TRA12' },
  { plate: '25', name: 'Erzurum', region: 'Doğu Anadolu', muniUrl: 'https://www.erzurum.bel.tr', govUrl: 'http://www.erzurum.gov.tr', tuikCode: 'TRA11' },
  { plate: '26', name: 'Eskişehir', region: 'İç Anadolu', muniUrl: 'https://www.eskisehir.bel.tr/tum-duyurular', govUrl: 'http://www.eskisehir.gov.tr', tuikCode: 'TR412' },
  { plate: '27', name: 'Gaziantep', region: 'Güneydoğu Anadolu', muniUrl: 'https://www.gaziantep.bel.tr', govUrl: 'http://www.gaziantep.gov.tr', tuikCode: 'TRC11' },
  { plate: '28', name: 'Giresun', region: 'Karadeniz', muniUrl: 'https://www.giresun.bel.tr', govUrl: 'http://www.giresun.gov.tr', tuikCode: 'TR903' },
  { plate: '29', name: 'Gümüşhane', region: 'Karadeniz', muniUrl: 'https://www.gumushane.bel.tr', govUrl: 'http://www.gumushane.gov.tr', tuikCode: 'TR906' },
  { plate: '30', name: 'Hakkari', region: 'Doğu Anadolu', muniUrl: 'https://www.hakkari.bel.tr', govUrl: 'http://www.hakkari.gov.tr', tuikCode: 'TRB24' },
  { plate: '31', name: 'Hatay', region: 'Akdeniz', muniUrl: 'https://www.hatay.bel.tr', govUrl: 'http://www.hatay.gov.tr', tuikCode: 'TR631' },
  { plate: '32', name: 'Isparta', region: 'Akdeniz', muniUrl: 'https://www.isparta.bel.tr', govUrl: 'http://www.isparta.gov.tr', tuikCode: 'TR612' },
  { plate: '33', name: 'Mersin', region: 'Akdeniz', muniUrl: 'https://www.mersin.bel.tr', govUrl: 'http://www.mersin.gov.tr', tuikCode: 'TR622' },
  { plate: '34', name: 'İstanbul', region: 'Marmara', muniUrl: 'https://www.ibb.istanbul', govUrl: 'http://www.istanbul.gov.tr', tuikCode: 'TR100' },
  { plate: '35', name: 'İzmir', region: 'Ege', muniUrl: 'https://www.izmir.bel.tr', govUrl: 'http://www.izmir.gov.tr', tuikCode: 'TR310' },
  { plate: '36', name: 'Kars', region: 'Doğu Anadolu', muniUrl: 'https://www.kars.bel.tr', govUrl: 'http://www.kars.gov.tr', tuikCode: 'TRA22' },
  { plate: '37', name: 'Kastamonu', region: 'Karadeniz', muniUrl: 'https://www.kastamonu.bel.tr', govUrl: 'http://www.kastamonu.gov.tr', tuikCode: 'TR821' },
  { plate: '38', name: 'Kayseri', region: 'İç Anadolu', muniUrl: 'https://www.kayseri.bel.tr', govUrl: 'http://www.kayseri.gov.tr', tuikCode: 'TR721' },
  { plate: '39', name: 'Kırklareli', region: 'Marmara', muniUrl: 'https://www.kirklareli.bel.tr', govUrl: 'http://www.kirklareli.gov.tr', tuikCode: 'TR213' },
  { plate: '40', name: 'Kırşehir', region: 'İç Anadolu', muniUrl: 'https://www.kirsehir.bel.tr/', govUrl: 'http://www.kirsehir.gov.tr', tuikCode: 'TR715' },
  { plate: '41', name: 'Kocaeli', region: 'Marmara', muniUrl: 'https://www.kocaeli.bel.tr/index.html', govUrl: 'http://www.kocaeli.gov.tr', tuikCode: 'TR421' },
  { plate: '42', name: 'Konya', region: 'İç Anadolu', muniUrl: 'https://www.konya.bel.tr', govUrl: 'http://www.konya.gov.tr', tuikCode: 'TR521' },
  { plate: '43', name: 'Kütahya', region: 'Ege', muniUrl: 'https://kutahya.bel.tr/m/duyurular.asp', govUrl: 'http://www.kutahya.gov.tr', tuikCode: 'TR333' },
  { plate: '44', name: 'Malatya', region: 'Doğu Anadolu', muniUrl: 'https://malatya.bel.tr/', govUrl: 'http://www.malatya.gov.tr', tuikCode: 'TRB11' },
  { plate: '45', name: 'Manisa', region: 'Ege', muniUrl: 'https://www.manisa.bel.tr', govUrl: 'http://www.manisa.gov.tr', tuikCode: 'TR331' },
  { plate: '46', name: 'Kahramanmaraş', region: 'Akdeniz', muniUrl: 'https://www.kahramanmaras.bel.tr', govUrl: 'http://www.kahramanmaras.gov.tr', tuikCode: 'TR632' },
  { plate: '47', name: 'Mardin', region: 'Güneydoğu Anadolu', muniUrl: 'https://www.mardin.bel.tr', govUrl: 'http://www.mardin.gov.tr', tuikCode: 'TRC31' },
  { plate: '48', name: 'Muğla', region: 'Ege', muniUrl: 'https://www.mugla.bel.tr/', govUrl: 'http://www.mugla.gov.tr', tuikCode: 'TR323' },
  { plate: '49', name: 'Muş', region: 'Doğu Anadolu', muniUrl: 'https://mus.bel.tr/', govUrl: 'http://www.mus.gov.tr', tuikCode: 'TRB22' },
  { plate: '50', name: 'Nevşehir', region: 'İç Anadolu', muniUrl: 'https://www.nevsehir.bel.tr', govUrl: 'http://www.nevsehir.gov.tr', tuikCode: 'TR714' },
  { plate: '51', name: 'Niğde', region: 'İç Anadolu', muniUrl: 'https://www.nigde.bel.tr', govUrl: 'http://www.nigde.gov.tr', tuikCode: 'TR713' },
  { plate: '52', name: 'Ordu', region: 'Karadeniz', muniUrl: 'https://www.ordu.bel.tr', govUrl: 'http://www.ordu.gov.tr', tuikCode: 'TR902' },
  { plate: '53', name: 'Rize', region: 'Karadeniz', muniUrl: 'https://www.rize.bel.tr', govUrl: 'http://www.rize.gov.tr', tuikCode: 'TR904' },
  { plate: '54', name: 'Sakarya', region: 'Marmara', muniUrl: 'https://www.sakarya.bel.tr', govUrl: 'http://www.sakarya.gov.tr', tuikCode: 'TR422' },
  { plate: '55', name: 'Samsun', region: 'Karadeniz', muniUrl: 'https://www.samsun.bel.tr', govUrl: 'http://www.samsun.gov.tr', tuikCode: 'TR831' },
  { plate: '56', name: 'Siirt', region: 'Güneydoğu Anadolu', muniUrl: 'https://www.siirt.bel.tr', govUrl: 'http://www.siirt.gov.tr', tuikCode: 'TRC34' },
  { plate: '57', name: 'Sinop', region: 'Karadeniz', muniUrl: 'https://www.sinop.bel.tr', govUrl: 'http://www.sinop.gov.tr', tuikCode: 'TR823' },
  { plate: '58', name: 'Sivas', region: 'İç Anadolu', muniUrl: 'https://sivas.bel.tr/duyurular', govUrl: 'http://www.sivas.gov.tr', tuikCode: 'TR722' },
  { plate: '59', name: 'Tekirdağ', region: 'Marmara', muniUrl: 'https://www.tekirdag.bel.tr', govUrl: 'http://www.tekirdag.gov.tr', tuikCode: 'TR211' },
  { plate: '60', name: 'Tokat', region: 'Karadeniz', muniUrl: 'https://tokat.bel.tr/duyurular', govUrl: 'http://www.tokat.gov.tr', tuikCode: 'TR832' },
  { plate: '61', name: 'Trabzon', region: 'Karadeniz', muniUrl: 'https://www.trabzon.bel.tr', govUrl: 'http://www.trabzon.gov.tr', tuikCode: 'TR901' },
  { plate: '62', name: 'Tunceli', region: 'Doğu Anadolu', muniUrl: 'https://tunceli.bel.tr/tr', govUrl: 'http://www.tunceli.gov.tr', tuikCode: 'TRB14' },
  { plate: '63', name: 'Şanlıurfa', region: 'Güneydoğu Anadolu', muniUrl: 'https://www.sanliurfa.bel.tr', govUrl: 'http://www.sanliurfa.gov.tr', tuikCode: 'TRC22' },
  { plate: '64', name: 'Uşak', region: 'Ege', muniUrl: 'https://www.usak.bel.tr', govUrl: 'http://www.usak.gov.tr', tuikCode: 'TR334' },
  { plate: '65', name: 'Van', region: 'Doğu Anadolu', muniUrl: 'https://van.bel.tr/', govUrl: 'http://www.van.gov.tr', tuikCode: 'TRB21' },
  { plate: '66', name: 'Yozgat', region: 'İç Anadolu', muniUrl: 'https://www.yozgat.bel.tr', govUrl: 'http://www.yozgat.gov.tr', tuikCode: 'TR723' },
  { plate: '67', name: 'Zonguldak', region: 'Karadeniz', muniUrl: 'https://www.zonguldak.bel.tr', govUrl: 'http://www.zonguldak.gov.tr', tuikCode: 'TR811' },
  { plate: '68', name: 'Aksaray', region: 'İç Anadolu', muniUrl: 'https://www.aksaray.bel.tr', govUrl: 'http://www.aksaray.gov.tr', tuikCode: 'TR712' },
  { plate: '69', name: 'Bayburt', region: 'Karadeniz', muniUrl: 'https://www.bayburt.bel.tr', govUrl: 'http://www.bayburt.gov.tr', tuikCode: 'TRA13' },
  { plate: '70', name: 'Karaman', region: 'İç Anadolu', muniUrl: 'https://www.karaman.bel.tr', govUrl: 'http://www.karaman.gov.tr', tuikCode: 'TR522' },
  { plate: '71', name: 'Kırıkkale', region: 'İç Anadolu', muniUrl: 'https://www.kirikkale.bel.tr', govUrl: 'http://www.kirikkale.gov.tr', tuikCode: 'TR711' },
  { plate: '72', name: 'Batman', region: 'Güneydoğu Anadolu', muniUrl: 'https://www.batman.bel.tr', govUrl: 'http://www.batman.gov.tr', tuikCode: 'TRC32' },
  { plate: '73', name: 'Şırnak', region: 'Güneydoğu Anadolu', muniUrl: 'https://www.sirnak.bel.tr/', govUrl: 'http://www.sirnak.gov.tr', tuikCode: 'TRC33' },
  { plate: '74', name: 'Bartın', region: 'Karadeniz', muniUrl: 'https://www.bartin.bel.tr', govUrl: 'http://www.bartin.gov.tr', tuikCode: 'TR813' },
  { plate: '75', name: 'Ardahan', region: 'Doğu Anadolu', muniUrl: 'https://www.ardahan.bel.tr', govUrl: 'http://www.ardahan.gov.tr', tuikCode: 'TRA24' },
  { plate: '76', name: 'Iğdır', region: 'Doğu Anadolu', muniUrl: 'https://www.igdir.bel.tr', govUrl: 'http://www.igdir.gov.tr', tuikCode: 'TRA23' },
  { plate: '77', name: 'Yalova', region: 'Marmara', muniUrl: 'https://www.yalova.bel.tr', govUrl: 'http://www.yalova.gov.tr', tuikCode: 'TR425' },
  { plate: '78', name: 'Karabük', region: 'Karadeniz', muniUrl: 'https://www.karabuk.bel.tr', govUrl: 'http://www.karabuk.gov.tr', tuikCode: 'TR812' },
  { plate: '79', name: 'Kilis', region: 'Güneydoğu Anadolu', muniUrl: 'https://www.kilis.bel.tr', govUrl: 'http://www.kilis.gov.tr', tuikCode: 'TRC13' },
  { plate: '80', name: 'Osmaniye', region: 'Akdeniz', muniUrl: 'https://www.osmaniye-bld.gov.tr', govUrl: 'http://www.osmaniye.gov.tr', tuikCode: 'TR633' },
  { plate: '81', name: 'Düzce', region: 'Karadeniz', muniUrl: 'https://www.duzce.bel.tr', govUrl: 'http://www.duzce.gov.tr', tuikCode: 'TR423' }
];

// ============================================================================
// MERKEZİ RESMÎ KAYNAK KATALOĞU (GERÇEK DURUM RAPORLAMALI)
// ============================================================================
const CORE_OFFICIAL_SOURCES = [
  {
    id: 'uab-duyurular',
    name: 'Ulaştırma ve Altyapı Bakanlığı Duyuruları',
    category: 'Kamu Personel Alımı',
    officialUrl: 'https://www.uab.gov.tr/duyurular/',
    connectionMethod: 'GitHub Actions üzerinden resmî duyuru taraması',
    accessStatus: 'Otomatik tarama listesine eklendi',
    statusType: 'active',
    legalNote: 'Açık duyuru bağlantıları aranır; ilan şartları resmî kaynaktan doğrulanmalıdır.'
  },
  {
    id: 'ssb-duyurular',
    name: 'Savunma Sanayii Başkanlığı Duyuruları',
    category: 'Kamu Personel Alımı',
    officialUrl: 'https://www.ssb.gov.tr/duyurular',
    connectionMethod: 'GitHub Actions üzerinden resmî duyuru taraması',
    accessStatus: 'Otomatik tarama listesine eklendi',
    statusType: 'active',
    legalNote: 'Açık duyuru bağlantıları aranır; ilan şartları resmî kaynaktan doğrulanmalıdır.'
  },
  {
    id: 'gsb-personel-duyurular',
    name: 'Gençlik ve Spor Bakanlığı Personel Duyuruları',
    category: 'Kamu Personel Alımı',
    officialUrl: 'https://pgm.gsb.gov.tr/',
    connectionMethod: 'GitHub Actions üzerinden resmî duyuru taraması',
    accessStatus: 'Otomatik tarama listesine eklendi',
    statusType: 'active',
    legalNote: 'Açık duyuru bağlantıları aranır; ilan şartları resmî kaynaktan doğrulanmalıdır.'
  },
  {
    id: 'osym-kpss-duyurulari',
    name: 'ÖSYM KPSS Ortaöğretim Duyuru ve Tercih Alımları',
    category: 'Merkezi Yerleştirme',
    officialUrl: 'https://www.osym.gov.tr/SinavGrubu/Menu/338',
    connectionMethod: 'GitHub Actions üzerinden düşük sıklıkta resmî duyuru taraması',
    accessStatus: 'Otomatik tarama listesine eklendi; başvuru işlemleri ÖSYM sisteminde yapılır',
    statusType: 'active',
    legalNote: 'Tarama duyuru bağlantılarını bulmaya çalışır; tercih tabloları ve aday işlemleri için ÖSYM sayfasını kontrol edin.'
  },
  {
    id: 'kariyer-kapisi-aktif-ilanlar',
    name: 'Cumhurbaşkanlığı Kariyer Kapısı Kamu İşe Alım İlanları',
    category: 'Kamu Personel Alımı',
    officialUrl: 'https://isealimkariyerkapisi.cbiko.gov.tr/',
    connectionMethod: 'Herkese açık aktif ilan listesi taraması',
    accessStatus: 'Otomatik tarama listesine eklendi; başvuru için e-Devlet gerekebilir',
    statusType: 'active',
    legalNote: 'Aktif ilan sayfası taranır; başvuru ve aday işlemleri Kariyer Kapısı/e-Devlet üzerinden yürütülür.'
  },
  {
    id: 'iskur-acik-isler',
    name: 'İŞKUR Açık İş İlanları & Kamu İşçi Alımları',
    category: 'Kamu & Özel Sektör',
    officialUrl: 'https://esube.iskur.gov.tr/Istihdam/AcikIsIlanAra.aspx',
    connectionMethod: 'Herkese açık arama formu bağlantısı ve duyuru bağlantı taraması',
    accessStatus: 'Otomatik tarama listesine eklendi; oturum isteyen adımlar atlanır',
    statusType: 'active',
    legalNote: 'İŞKUR arama ve başvuru adımlarındaki oturum/CAPTCHA aşılmaz; bulunabilen açık bağlantılar gösterilir.'
  },
  {
    id: 'memurjet-is-ilanlari',
    name: 'MemurJet Kamu İş İlanları',
    category: 'İkincil İlan ve Şart Kaynağı',
    officialUrl: 'https://www.memurjet.com/is-ilanlari',
    connectionMethod: 'İlan özeti ve koşul metni taraması; resmî ilanla eşleştirildiğinde eksik koşulları tamamlar',
    accessStatus: 'İkincil bilgi kaynağı; başvuru öncesi resmî kurum ilanını doğrulayın',
    statusType: 'restricted',
    sourceType: 'secondary',
    legalNote: 'MemurJet ilan ayrıntılarındaki eğitim, KPSS, ehliyet ve belge koşulları profil karşılaştırmasını destekler. Başvurular kurumun resmî adresinden yapılır.'
  },
  {
    id: 'kadroatlasi-belediye-ilanlari',
    name: 'Kadro Atlası Belediye İlanları',
    category: 'İkincil Belediye İlan Kaynağı',
    officialUrl: 'https://kadroatlasi.com.tr/ilan/kategori/belediye',
    connectionMethod: 'Belediye personel alım ilanlarını ikincil listeden tarama',
    accessStatus: 'İkincil ilan kaynağı; resmî kurum bağlantıları ayrıca doğrulanır',
    statusType: 'restricted',
    sourceType: 'secondary',
    legalNote: 'Kadro Atlası ilanları keşif amaçlıdır; şart ve başvuru bilgileri resmî duyurudan doğrulanır.'
  },
  {
    id: 'sbb-kamu-ilanlari',
    name: 'Strateji ve Bütçe Başkanlığı Kamu İlanları',
    category: 'Kamu Personel Alımı',
    officialUrl: 'https://kamuilan.sbb.gov.tr/',
    connectionMethod: 'Resmî kamu ilan portalı taraması',
    accessStatus: 'Otomatik tarama listesine eklendi',
    statusType: 'active',
    legalNote: 'Açık ilan bağlantıları bulunur; başvuru şartları kaynak ilanın kendisinden kontrol edilir.'
  },
  {
    id: 'resmi-gazete-ilanlar',
    name: 'T.C. Resmî Gazete Çeşitli İlanlar (Kamu Akademik & Memur)',
    category: 'Resmî Duyuru',
    officialUrl: 'https://resmigazete.gov.tr/',
    connectionMethod: 'GitHub Actions üzerinden resmî ilan sayfası taraması',
    accessStatus: 'Otomatik tarama listesine eklendi; PDF ekleri her zaman ayrıştırılamayabilir',
    statusType: 'active',
    legalNote: 'Duyuru bağlantıları aranır. PDF eklerinin içeriği ayrıştırılamazsa kaynak linkinden kontrol edin.'
  },
  {
    id: 'tbb-duyurular',
    name: 'Türkiye Belediyeler Birliği Duyuruları',
    category: 'Yerel Yönetimler (81 İl)',
    officialUrl: 'https://www.tbb.gov.tr/tr',
    connectionMethod: 'GitHub Actions üzerinden resmî duyuru taraması',
    accessStatus: 'Otomatik tarama listesine eklendi',
    statusType: 'active',
    legalNote: 'TBB duyuruları taranır; 81 il belediyesinin ilanları için ayrıca her belediyenin açık sayfası kontrol edilir.'
  },
  {
    id: 'ilan-gov-tr',
    name: 'Türkiye İlan Portalı',
    category: 'Resmî İlanlar',
    officialUrl: 'https://www.ilan.gov.tr/',
    connectionMethod: 'GitHub Actions üzerinden açık sayfa taraması',
    accessStatus: 'Otomatik tarama listesine eklendi',
    statusType: 'active',
    legalNote: 'Portalın erişilebilir duyuru bağlantıları aranır; tarama sonucu kaynak durumunda gösterilir.'
  },
  {
    id: 'meb-personel-duyurulari',
    name: 'Millî Eğitim Bakanlığı Personel Duyuruları',
    category: 'Kamu Personel Alımı',
    officialUrl: 'https://personel.meb.gov.tr/',
    connectionMethod: 'GitHub Actions üzerinden resmî sayfa taraması',
    accessStatus: 'Otomatik tarama listesine eklendi',
    statusType: 'active',
    legalNote: 'Açık duyuru bağlantıları taranır; son şart ve başvuru adımları kurum sayfasından doğrulanır.'
  }
];

const EDUCATION_FIELDS = [
  'Genel Lise / Tüm Ortaöğretim Alanları',
  'Bilişim Teknolojileri',
  'Elektrik-Elektronik Teknolojisi',
  'Metal Teknolojisi',
  'Makine ve Tasarım Teknolojisi',
  'Motorlu Araçlar Teknolojisi',
  'İnşaat Teknolojisi',
  'Muhasebe ve Finansman',
  'Büro Yönetimi ve Yönetici Asistanlığı',
  'Sağlık Hizmetleri / Hemşirelik Yardımcılığı',
  'Adalet',
  'İtfaiyecilik ve Yangın Güvenliği',
  'Gıda Teknolojisi',
  'Konaklama ve Seyahat Hizmetleri',
  'Diğer Mesleki ve Teknik Alanlar'
];

const DRIVER_LICENSES = ['Yok', 'M', 'A1', 'A2', 'A', 'B1', 'B', 'BE', 'C1', 'C', 'CE', 'D1', 'D', 'DE', 'F', 'G'];

const PREFERRED_ROLE_OPTIONS = [
  'Memur', 'Büro Personeli', 'Veri Hazırlama ve Kontrol İşletmeni (VHKİ)', 'Bilgisayar İşletmeni',
  'Güvenlik Görevlisi (Silahlı)', 'Güvenlik Görevlisi (Silahsız)', 'Zabıta Memuru', 'İtfaiye Eri',
  'Şoför', 'Hizmetli', 'Destek Personeli', 'İşçi', 'Aşçı', 'Teknisyen', 'Tekniker', 'Mühendis',
  'Hemşire', 'Sağlık Teknikeri', 'Sağlık Personeli', 'Öğretmen', 'Laborant', 'Büro Görevlisi',
  'Koruma ve Güvenlik Görevlisi', 'Temizlik Görevlisi', 'Sosyal Çalışmacı', 'Psikolog', 'Avukat',
  'Muhasebe Personeli', 'İnsan Kaynakları Personeli', 'Veteriner Hekim', 'İmam-Hatip', 'Diğer Kamu Kadroları'
];

const CERTIFICATE_OPTIONS = [
  'Silahlı Özel Güvenlik Kimlik Kartı', 'Silahsız Özel Güvenlik Kimlik Kartı',
  'İlk Yardım Sertifikası', 'MEB Bilgisayar İşletmenliği Sertifikası', 'Bilgisayar İşletmenliği Sertifikası',
  'SRC1 Belgesi', 'SRC2 Belgesi', 'SRC3 Belgesi', 'SRC4 Belgesi', 'Psikoteknik Belgesi',
  'Hijyen Eğitimi Sertifikası', 'Forklift Operatörlük Belgesi', 'Ustalık Belgesi', 'Kalfalık Belgesi',
  'İş Sağlığı ve Güvenliği Sertifikası', 'Yangın Eğitimi Sertifikası', 'İşaret Dili Sertifikası',
  'Yabancı Dil Sertifikası', 'Bilgisayar Programları Sertifikası', 'Muhasebe Sertifikası',
  'Hasta Kabul Sertifikası', 'Tıbbi Sekreterlik Sertifikası', 'AutoCAD Sertifikası',
  'Elektrik Yetki Belgesi', 'Kaynakçılık Sertifikası'
];

function splitProfileSelections(value) {
  return [...new Set(String(value || '').split(',').map((item) => item.trim()).filter(Boolean))];
}

function normalizeSavedCertificates(value) {
  return splitProfileSelections(value).map((item) => {
    const normalized = normalizeCriterion(item);
    if (normalized.includes('silah') && normalized.includes('guvenlik') && normalized.includes('kimlik')) {
      return normalized.includes('silahsiz') ? 'Silahsız Özel Güvenlik Kimlik Kartı' : 'Silahlı Özel Güvenlik Kimlik Kartı';
    }
    const srcMatch = normalized.match(/src\s*([1-4])/);
    if (srcMatch) return `SRC${srcMatch[1]} Belgesi`;
    if (normalized.includes('hijyen')) return 'Hijyen Eğitimi Sertifikası';
    if (normalized.includes('bilgisayar') && (normalized.includes('isletmen') || normalized.includes('sertifika'))) {
      return normalized.includes('meb') ? 'MEB Bilgisayar İşletmenliği Sertifikası' : 'Bilgisayar İşletmenliği Sertifikası';
    }
    return item;
  });
}

// ============================================================================
// STANDALONE BACKEND & CRON KURULUM DOSYALARI (İNDİRİLEBİLİR GERÇEK KOD)
// ============================================================================
const BACKEND_WORKER_CODE = `/**
 * İşPusulam - Gerçek Sunucu Zamanlayıcısı (Europe/Istanbul Pazartesi-Cumartesi 07:00)
 * Gereksinimler: Node.js 20+, firebase-admin, node-cron
 * Kurulum: npm install firebase-admin node-cron
 */
const cron = require('node-cron');
const admin = require('firebase-admin');

// Service Account JSON anahtarınızı çevre değişkeninden yükleyin:
// export GOOGLE_APPLICATION_CREDENTIALS="/path/to/serviceAccountKey.json"
admin.initializeApp({
  credential: admin.credential.applicationDefault()
});

const db = admin.firestore();
const APP_ID = process.env.APP_ID || 'ispusulam-18737';

async function checkOfficialSources() {
  const startTime = new Date();
  console.log(\`[\${startTime.toISOString()}] İşPusulam kaynak kontrol görevi başladı (Europe/Istanbul)...\`);

  const sourcesRef = db.collection(\`artifacts/\${APP_ID}/public/data/sourceChecks\`);
  const logsRef = db.collection(\`artifacts/\${APP_ID}/public/data/schedulerLogs\`);

  try {
    // Yalnızca CAPTCHA/oturum engeli olmayan ve izinli açık uçları kontrol et
    const snapshot = await sourcesRef.get();
    let checkedCount = 0;
    let skippedCount = 0;

    for (const docSnap of snapshot.docs) {
      const source = docSnap.data();
      if (source.statusType === 'blocked' || source.statusType === 'restricted') {
        skippedCount++;
        continue; // Kullanım koşulları gereği CAPTCHA / giriş korumalı kaynaklar taranmaz
      }

      try {
        const res = await fetch(source.officialUrl, {
          method: 'HEAD',
          headers: { 'User-Agent': 'IsPusulam-Official-Monitor/1.0 (+iletisim@ispusulam.local)' }
        });

        await docSnap.ref.update({
          lastCheckedAt: admin.firestore.FieldValue.serverTimestamp(),
          lastHttpStatus: res.status
        });
        checkedCount++;
      } catch (fetchErr) {
        await logsRef.add({
          sourceId: docSnap.id,
          level: 'ERROR',
          message: \`Erişim hatası (\${source.officialUrl}): \${fetchErr.message}\`,
          createdAt: admin.firestore.FieldValue.serverTimestamp()
        });
      }
    }

    // Süresi geçen ilanları arşivle (sonTarih < şu an)
    const jobsRef = db.collection(\`artifacts/\${APP_ID}/public/data/jobs\`);
    const jobsSnap = await jobsRef.get();
    const now = new Date();
    let expiredCount = 0;

    for (const jobDoc of jobsSnap.docs) {
      const job = jobDoc.data();
      if (job.status === 'active' && job.deadline && new Date(job.deadline) < now) {
        await jobDoc.ref.update({ status: 'expired', updatedAt: admin.firestore.FieldValue.serverTimestamp() });
        expiredCount++;
      }
    }

    await logsRef.add({
      level: 'INFO',
      message: \`Zamanlayıcı tamamlandı. Kontrol edilen: \${checkedCount}, Atlanan (Kısıtlı/CAPTCHA): \${skippedCount}, Arşivlenen süresi geçmiş ilan: \${expiredCount}\`,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
  } catch (err) {
    await logsRef.add({
      level: 'CRITICAL',
      message: \`Genel zamanlayıcı hatası: \${err.message}\`,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
  }
}

// Pazartesi (1) - Cumartesi (6) her sabah 07:00 Europe/Istanbul saat diliminde çalışır
cron.schedule('0 7 * * 1-6', () => {
  checkOfficialSources();
}, {
  scheduled: true,
  timezone: 'Europe/Istanbul'
});

console.log('İşPusulam Zamanlayıcı Servisi aktif. Çalışma takvimi: Pazartesi-Cumartesi 07:00 (Europe/Istanbul).');
`;

const FIRESTORE_RULES_CODE = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null; }

    // İlan, kaynak ve şehir verileri oturum açanlara açık; istemciler bu kayıtları değiştiremez.
    match /artifacts/{appId}/public/data/{collection}/{docId} {
      allow read: if signedIn();
      allow write: if false;
    }

    // Profil ve belge kayıtları yalnızca sahibine açık.
    match /artifacts/{appId}/users/{userId}/{collection}/{docId} {
      allow read, write: if signedIn() && request.auth.uid == userId;
    }

    // Eşleşmeyen diğer bütün yollar kapalı kalır.
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
`;

// ============================================================================
// YARDIMCI FONKSİYONLAR
// ============================================================================
function normalizeUrlHash(url) {
  return (url || '').trim().toLowerCase().replace(/\/+$/, '');
}

function formatDateTR(dateInput) {
  if (!dateInput) return 'Belirtilmedi';
  try {
    const d = dateInput?.toDate ? dateInput.toDate() : new Date(dateInput);
    if (Number.isNaN(d.getTime())) return 'Geçersiz Tarih';
    return d.toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return 'Belirtilmedi';
  }
}

function formatDateTimeTR(dateInput) {
  if (!dateInput) return 'Henüz kontrol edilmedi';
  try {
    const d = dateInput?.toDate ? dateInput.toDate() : new Date(dateInput);
    if (Number.isNaN(d.getTime())) return 'Henüz kontrol edilmedi';
    return d.toLocaleString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return 'Henüz kontrol edilmedi';
  }
}

function daysUntilDeadline(deadlineStr) {
  if (!deadlineStr) return null;
  const end = new Date(deadlineStr);
  end.setHours(23, 59, 59, 999);
  const now = new Date();
  const diffMs = end.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

function isUnknownCriterion(value) {
  return !value || /kontrol edin|belirtilen şart|resm[iî] duyurudan|metinden çıkarılamadı/iu.test(String(value));
}

function normalizeCriterion(value) {
  return String(value || '').toLocaleLowerCase('tr-TR').replaceAll('ı', 'i').normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

// Compare profile information with conditions extracted from the official notice.
function evaluateJobMatch(job, profile) {
  if (!profile) {
    return { matched: false, reasons: [], warnings: ['Profil bilgilerinizi doldurarak uygunluk analizi görebilirsiniz.'] };
  }

  const reasons = [];
  const warnings = [];
  const requirements = job.requirements?.status === 'read' ? job.requirements : null;
  if (job.recordType === 'official-announcement' && !job.requirements) {
    warnings.push('Duyuru koşulları analiz sırasına alındı; bu ilan için uygunluk sonucu henüz tamamlanmadı.');
  }

  const targetCities = [
    ...(profile.residenceCity ? [profile.residenceCity] : []),
    ...(Array.isArray(profile.followedCities) ? profile.followedCities : [])
  ];
  if (job.city && (job.city === 'Türkiye Geneli' || targetCities.includes(job.city))) {
    reasons.push(job.city === 'Türkiye Geneli'
      ? 'Türkiye Geneli alım olduğu için konum şartı uygun.'
      : `Takip ettiğiniz veya ikamet ettiğiniz il (${job.city}) ile eşleşiyor.`);
  } else if (job.city && targetCities.length > 0) {
    warnings.push(`İlan ili (${job.city}), seçili illeriniz dışında.`);
  }

  const userScore = parseFloat(profile.kpssScore);
  const kpss = requirements?.kpss;
  if (kpss?.status === 'not_required') {
    reasons.push('Duyuruda KPSS şartı aranmadığı belirtilmiş.');
  } else if (kpss?.status === 'required') {
    const scoreTypes = [...new Set([...kpss.requirement.matchAll(/P\s*\d{2,3}/giu)].map(([type]) => type.replace(/\s+/gu, '').toUpperCase()))];
    const p94Minimum = kpss.minScoresByType?.P94 ?? (scoreTypes.length <= 1 ? kpss.minScore : null);
    if (!scoreTypes.length) {
      warnings.push('Duyuruda KPSS şartı var ancak puan türü metinden çıkarılamadı; P94 puanınızla karşılaştırılamıyor.');
    } else if (!scoreTypes.includes('P94')) {
      warnings.push(`İlan ${scoreTypes.join(' / ')} puan türlerini istiyor; profilinizde P94 puanı kayıtlı.`);
    } else if (p94Minimum !== null && p94Minimum !== undefined) {
      if (!Number.isNaN(userScore) && userScore >= p94Minimum) reasons.push(`KPSS P94 puanınız (${userScore}), duyurudaki taban puanı (${p94Minimum}) karşılıyor.`);
      else if (!Number.isNaN(userScore)) warnings.push(`KPSS P94 puanınız (${userScore}), duyurudaki taban puanın (${p94Minimum}) altında.`);
      else warnings.push(`Duyuru en az ${p94Minimum} KPSS puanı istiyor; profilinizde puan kayıtlı değil.`);
    } else {
      warnings.push(`Duyuruda ${kpss.requirement} şartı var; P94 için asgari puan ayrı belirtilmediği için puan koşulu doğrulanamıyor.`);
    }
  } else if (requirements && kpss?.status === 'not_found') {
    warnings.push('Duyuru metninde açık bir KPSS şartı bulunamadı; puan koşulu analiz edilemedi.');
  } else if (Number(job.kpssMinScore) > 0 && !isUnknownCriterion(job.kpssRequirement)) {
    const minScore = Number(job.kpssMinScore);
    if (!Number.isNaN(userScore) && userScore >= minScore) reasons.push(`P94 puanınız (${userScore}) ilan taban puanını (${minScore}) karşılıyor.`);
    else if (!Number.isNaN(userScore)) warnings.push(`P94 puanınız (${userScore}) ilan taban puanının (${minScore}) altında.`);
    else warnings.push(`İlan en az ${minScore} P94 puanı istiyor; profilinizde puan kayıtlı değil.`);
  } else if (!requirements && !isUnknownCriterion(job.kpssRequirement) && job.kpssRequirement !== 'KPSS Şartı Yok') {
    warnings.push(`İlanda ${job.kpssRequirement} şartı var; profil puanıyla karşılaştırma için taban puan belirtilmemiş.`);
  }

  const education = requirements?.education;
  const educationFields = education?.fields || (!isUnknownCriterion(job.educationField) ? [job.educationField] : []);
  if (education?.status === 'not_found') {
    warnings.push('Duyuru metninde açık bir mezuniyet alanı bulunamadı.');
  } else if (educationFields.length) {
    if (educationFields.includes('Genel Lise / Tüm Ortaöğretim Alanları') || educationFields.includes(profile.educationField)) {
      reasons.push(`Kayıtlı mezuniyet alanınız (${profile.educationField || 'belirtilmedi'}), duyuruda istenen ${educationFields.join(' veya ')} koşuluyla uyuşuyor.`);
    } else if (profile.educationField) {
      warnings.push(`Duyuru ${educationFields.join(' veya ')} mezuniyeti istiyor; profilinizde ${profile.educationField} kayıtlı.`);
    } else {
      warnings.push(`Duyuru ${educationFields.join(' veya ')} mezuniyeti istiyor; profilinizde mezuniyet alanı yok.`);
    }
  }

  const license = requirements?.driverLicense;
  const requiredClasses = license?.classes || (!isUnknownCriterion(job.driverLicense) && job.driverLicense !== 'Yok' ? [job.driverLicense] : []);
  if (license?.status === 'not_found' && license.evidence?.length) {
    warnings.push(`Duyuruda ehliyetten söz ediliyor ancak istenen sınıf çıkarılamadı: “${license.evidence[0]}”`);
  } else if (license?.status === 'not_found') {
    reasons.push('Okunabilen duyuru metninde ehliyet sınıfı şartı bulunamadı.');
  } else if (requiredClasses.length) {
    if (requiredClasses.includes(profile.driverLicense)) {
      reasons.push(`Profilinizdeki ${profile.driverLicense} sınıfı ehliyet, duyuruda istenen ${requiredClasses.join('/')} sınıfıyla eşleşiyor.`);
    } else if (license?.status === 'preferred') {
      warnings.push(`Duyuruda ${requiredClasses.join('/')} sınıfı ehliyet tercih sebebi; profilinizde ${profile.driverLicense || 'ehliyet yok'} kayıtlı.`);
    } else {
      warnings.push(`Duyuru ${requiredClasses.join('/')} sınıfı ehliyet istiyor; profilinizde ${profile.driverLicense && profile.driverLicense !== 'Yok' ? `${profile.driverLicense} sınıfı` : 'ehliyet'} kayıtlı.`);
    }
  }

  const certificates = requirements?.certificates;
  if (certificates?.status === 'required') {
    const userCertList = String(profile.certificates || '').split(',').map((item) => item.trim()).filter(Boolean);
    const evidence = certificates.items || [];
    const matchedCert = userCertList.find((userCert) => evidence.some((item) =>
      normalizeCriterion(item).includes(normalizeCriterion(userCert))
      || normalizeCriterion(userCert).includes(normalizeCriterion(item))));
    if (matchedCert) reasons.push(`Kayıtlı belgeniz (${matchedCert}), duyurudaki özel şart metniyle eşleşiyor.`);
    else warnings.push(`Duyuruda zorunlu belge/sertifika şartı var: ${evidence[0] || 'özel belge koşulu'}. Profilinizde bu belgeyle eşleşen kayıt yok.`);
  } else if (certificates?.status === 'mentioned') {
    warnings.push(`Duyuruda belge/sertifikadan söz ediliyor; zorunlu olup olmadığı net değil: ${certificates.items[0]}`);
  } else if (certificates?.status === 'not_found') {
    reasons.push('Okunabilen duyuru metninde zorunlu bir sertifika veya belge koşulu bulunamadı.');
  } else if (!requirements && !isUnknownCriterion(job.certificatesRequired)) {
    const userCertList = String(profile.certificates || '').split(',').map((item) => item.trim()).filter(Boolean);
    const hasMatch = userCertList.some((item) => normalizeCriterion(job.certificatesRequired).includes(normalizeCriterion(item)));
    if (hasMatch) reasons.push('Kayıtlı sertifikanız ilan şartıyla eşleşiyor.');
    else warnings.push(`İlan şu belgeyi istiyor: ${job.certificatesRequired}. Profilinizde bu belge kayıtlı değil.`);
  }

  for (const condition of requirements?.additionalRequirements || []) {
    warnings.push(`Ek duyuru koşulu profilinizdeki bilgilerle karşılaştırılamıyor: “${condition}”`);
  }

  if (profile.preferredRoles && job.title) {
    const roles = profile.preferredRoles.split(',').map((role) => role.trim().toLocaleLowerCase('tr-TR')).filter(Boolean);
    const title = job.title.toLocaleLowerCase('tr-TR');
    const matchedRole = roles.find((role) => title.includes(role));
    if (matchedRole) reasons.push(`İlan unvanı meslek tercihiniz ("${matchedRole}") ile eşleşiyor.`);
  }

  if (job.requirements?.status === 'unavailable') {
    warnings.push(job.requirements.message || 'İlan sayfasındaki koşul metni okunamadı.');
  }

  return {
    matched: reasons.length > 0 && warnings.length === 0,
    partial: reasons.length > 0 && warnings.length > 0,
    reasons,
    warnings
  };
}

// ============================================================================
// ANA UYGULAMA BİLEŞENİ
// ============================================================================
export default function App() {
  // Kimlik Doğrulama Durumu
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Navigasyon & Arayüz Durumu
  const [activeTab, setActiveTab] = useState('jobs'); // 'jobs' | 'sources' | 'cities' | 'profile' | 'scheduler'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [addJobModalOpen, setAddJobModalOpen] = useState(false);

  // Veritabanı Verileri (Firestore Gerçek Zamanlı Koleksiyonlar)
  const [jobs, setJobs] = useState([]);
  const [automatedJobs, setAutomatedJobs] = useState([]);
  const [jobFeedMeta, setJobFeedMeta] = useState(null);
  const [sourcesMeta, setSourcesMeta] = useState({});
  const [cityMetrics, setCityMetrics] = useState({});
  const [schedulerLogs, setSchedulerLogs] = useState([]);
  const [userProfile, setUserProfile] = useState({
    displayName: '',
    educationField: 'Genel Lise / Tüm Ortaöğretim Alanları',
    kpssScore: '',
    certificates: '',
    driverLicense: 'Yok',
    residenceCity: 'Adana',
    followedCities: ['Adana', 'Ankara', 'İstanbul'],
    preferredRoles: '',
    emailNotifications: false
  });
  const [userDocuments, setUserDocuments] = useState([]);
  const selectedRoleValues = useMemo(() => splitProfileSelections(userProfile.preferredRoles), [userProfile.preferredRoles]);
  const selectedRoleSet = useMemo(() => new Set(selectedRoleValues), [selectedRoleValues]);
  const selectedCertificateValues = useMemo(() => normalizeSavedCertificates(userProfile.certificates), [userProfile.certificates]);
  const selectedCertificateSet = useMemo(() => new Set(selectedCertificateValues), [selectedCertificateValues]);
  const updateProfileSelection = (field, option, checked, normalize = false) => {
    setUserProfile((previous) => {
      const current = normalize ? normalizeSavedCertificates(previous[field]) : splitProfileSelections(previous[field]);
      const next = checked ? [...new Set([...current, option])] : current.filter((item) => item !== option);
      return { ...previous, [field]: next.join(', ') };
    });
  };

  // Public, automatically collected announcement feed (updated by GitHub Actions).
  useEffect(() => {
    let alive = true;
    const loadFeed = () => fetch(`${import.meta.env.BASE_URL}jobs-feed.json?t=${Date.now()}`, { cache: 'no-store' })
      .then((response) => response.ok ? response.json() : null)
      .then((feed) => {
        if (alive && Array.isArray(feed?.jobs)) {
          setAutomatedJobs(feed.jobs);
          setJobFeedMeta({ updatedAt: feed.updatedAt, scannedSources: feed.scannedSources, sourceCount: feed.sourceCount, sourceErrors: feed.sourceErrors || [], sourceResults: feed.sourceResults || [] });
        }
      })
      .catch((error) => console.warn('Otomatik ilan akışı okunamadı:', error));
    loadFeed();
    const timer = setInterval(loadFeed, 30 * 60 * 1000);
    return () => { alive = false; clearInterval(timer); };
  }, []);

  // İlan Filtreleme Durumları
  const [jobSubTab, setJobSubTab] = useState('active'); // 'active' | 'expired'
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCity, setFilterCity] = useState('');
  const [filterSource, setFilterSource] = useState('');
  const [filterEducation, setFilterEducation] = useState('');
  const [filterOnlyMatching, setFilterOnlyMatching] = useState(false);

  // Yeni Resmî İlan Ekleme Formu
  const [newJob, setNewJob] = useState({
    title: '',
    institution: '',
    city: 'Adana',
    educationField: 'Genel Lise / Tüm Ortaöğretim Alanları',
    kpssRequirement: 'KPSS P94 (Ortaöğretim)',
    kpssMinScore: '',
    certificatesRequired: '',
    driverLicense: 'Yok',
    deadline: '',
    sourceName: 'Kariyer Kapısı Kamu İlanları',
    officialUrl: ''
  });
  const [savingJob, setSavingJob] = useState(false);

  // Kaynak Dizini Filtreleri
  const [provinceSearch, setProvinceSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState('');
  const [probingSourceId, setProbingSourceId] = useState(null);

  // Şehir Karşılaştırma Seçimleri
  const [compareCities, setCompareCities] = useState(['Adana', 'Ankara', 'İstanbul']);
  const [editingCityMetric, setEditingCityMetric] = useState(null);
  const [cityMetricForm, setCityMetricForm] = useState({
    populationText: '',
    populationSource: 'TÜİK Adrese Dayalı Nüfus Kayıt Sistemi (ADNKS)',
    populationDate: '',
    weatherAirText: '',
    weatherAirSource: 'Meteoroloji Genel Müdürlüğü (MGM) / ÇŞİDB Hava Kalitesi',
    weatherAirDate: '',
    rentText: '',
    rentSource: '',
    rentDate: '',
    costOfLivingText: '',
    costOfLivingSource: '',
    costOfLivingDate: '',
    safetyText: '',
    safetySource: '',
    safetyDate: ''
  });

  // Profil & Belge Kasası Durumları
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [docCategory, setDocCategory] = useState('KPSS Ortaöğretim Sonuç Belgesi');
  const [followedCityInput, setFollowedCityInput] = useState('İzmir');

  // Bildirim Paneli
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);

  const showToast = (text, type = 'info') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  // --------------------------------------------------------------------------
  // 1. ADIM: FIREBASE AUTH BAŞLATMA (ZORUNLU KURAL 3)
  // --------------------------------------------------------------------------
  useEffect(() => {
    let alive = true;
    let initialAuthAttempted = false;
    let hasSeenUser = false;
    let anonymousSignInPending = false;

    const enterAnonymousSession = () => {
      if (anonymousSignInPending) return;
      anonymousSignInPending = true;
      signInAnonymously(auth)
        .catch((err) => {
          console.error('Anonim oturum başlatılamadı:', err);
          if (alive) {
            setUser(null);
            setAuthReady(true);
            showToast('Girişsiz profil kaydı açılamadı. Firebase Console’da Anonim oturum açmayı etkinleştirin.', 'error');
          }
        })
        .finally(() => {
          anonymousSignInPending = false;
        });
    };

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!alive) return;
      if (currentUser) {
        hasSeenUser = true;
        setUser(currentUser);
        setAuthReady(true);
        return;
      }

      setUser(null);
      if (hasSeenUser) {
        enterAnonymousSession();
        return;
      }
      if (initialAuthAttempted) return;
      initialAuthAttempted = true;

      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
        signInWithCustomToken(auth, __initial_auth_token).catch((err) => {
          console.error('Özel oturum başlatılamadı:', err);
          enterAnonymousSession();
        });
      } else {
        enterAnonymousSession();
      }
    });
    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);

  // --------------------------------------------------------------------------
  // 2. ADIM: FIRESTORE KOLEKSİYON DİNLEYİCİLERİ (ZORUNLU KURAL 1 & 2)
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!user) return;

    // A) İlanlar (Public)
    const jobsCol = collection(db, 'artifacts', appId, 'public', 'data', 'jobs');
    const unsubJobs = onSnapshot(
      jobsCol,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => {
          const tA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
          const tB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
          return tB - tA;
        });
        setJobs(list);
      },
      (err) => console.error('İlan okuma hatası:', err)
    );

    // B) Kaynak Kontrol Meta Verileri (Public)
    const sourcesCol = collection(db, 'artifacts', appId, 'public', 'data', 'sourceChecks');
    const unsubSources = onSnapshot(
      sourcesCol,
      (snap) => {
        const map = {};
        snap.docs.forEach((d) => {
          map[d.id] = { id: d.id, ...d.data() };
        });
        setSourcesMeta(map);
      },
      (err) => console.error('Kaynak meta okuma hatası:', err)
    );

    // C) Şehir Resmî Metrikleri (Public - Yalnızca kullanıcıların doğrulayıp girdiği resmi veriler)
    const citiesCol = collection(db, 'artifacts', appId, 'public', 'data', 'cityMetrics');
    const unsubCities = onSnapshot(
      citiesCol,
      (snap) => {
        const map = {};
        snap.docs.forEach((d) => {
          map[d.id] = { id: d.id, ...d.data() };
        });
        setCityMetrics(map);
      },
      (err) => console.error('Şehir verisi okuma hatası:', err)
    );

    // D) Zamanlayıcı & Senkronizasyon Logları (Public)
    const logsCol = collection(db, 'artifacts', appId, 'public', 'data', 'schedulerLogs');
    const unsubLogs = onSnapshot(
      logsCol,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => {
          const tA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
          const tB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
          return tB - tA;
        });
        setSchedulerLogs(list);
      },
      (err) => console.error('Log okuma hatası:', err)
    );

    // E) Kullanıcı Profili (Private)
    const profileDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
    const unsubProfile = onSnapshot(
      profileDocRef,
      (snap) => {
        if (snap.exists()) {
          setUserProfile((prev) => ({ ...prev, ...snap.data() }));
        }
      },
      (err) => console.error('Profil okuma hatası:', err)
    );

    // F) Kullanıcı Özel Belgeleri (Private)
    const docsCol = collection(db, 'artifacts', appId, 'users', user.uid, 'documents');
    const unsubDocs = onSnapshot(
      docsCol,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => {
          const tA = a.uploadedAt?.toMillis ? a.uploadedAt.toMillis() : 0;
          const tB = b.uploadedAt?.toMillis ? b.uploadedAt.toMillis() : 0;
          return tB - tA;
        });
        setUserDocuments(list);
      },
      (err) => console.error('Belge listesi okuma hatası:', err)
    );

    return () => {
      unsubJobs();
      unsubSources();
      unsubCities();
      unsubLogs();
      unsubProfile();
      unsubDocs();
    };
  }, [user]);

  // --------------------------------------------------------------------------
  // İLAN TEKİLLEŞTİRME, SÜRE KONTROLÜ VE FİLTRELEME
  // --------------------------------------------------------------------------
  const { activeJobs, expiredJobs, activeCityJobCounts } = useMemo(() => {
    const seenUrls = new Set();
    const active = [];
    const expired = [];
    const cityCounts = {};

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    for (const job of [...jobs, ...automatedJobs]) {
      const urlKey = normalizeUrlHash(job.officialUrl) || job.id;
      if (seenUrls.has(urlKey)) continue; // Tekilleştirme (Deduplication)
      seenUrls.add(urlKey);

      const deadlineDate = job.deadline ? new Date(job.deadline) : null;
      if (deadlineDate) {
        deadlineDate.setHours(23, 59, 59, 999);
      }

      const isExpired = deadlineDate ? deadlineDate < todayStart : false;
      const matchInfo = evaluateJobMatch(job, userProfile);
      const enrichedJob = { ...job, isExpired, matchInfo };

      if (isExpired) {
        expired.push(enrichedJob);
      } else {
        active.push(enrichedJob);
        if (job.city) {
          cityCounts[job.city] = (cityCounts[job.city] || 0) + 1;
        }
      }
    }

    return { activeJobs: active, expiredJobs: expired, activeCityJobCounts: cityCounts };
  }, [jobs, automatedJobs, userProfile]);

  const displayedJobs = useMemo(() => {
    const pool = jobSubTab === 'active' ? activeJobs : expiredJobs;
    return pool.filter((job) => {
      if (filterCity && job.city !== filterCity) return false;
      if (filterSource && job.sourceName !== filterSource) return false;
      if (filterEducation && job.educationField !== filterEducation) return false;
      if (filterOnlyMatching && !job.matchInfo.matched && !job.matchInfo.partial) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${job.title} ${job.institution} ${job.city} ${job.certificatesRequired || ''} ${job.kpssRequirement || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [jobSubTab, activeJobs, expiredJobs, filterCity, filterSource, filterEducation, filterOnlyMatching, searchQuery]);

  // --------------------------------------------------------------------------
  // BİLDİRİMLER: YENİ UYGUN İLANLAR VE SÜRESİ 3 GÜN İÇİNDE DOLACAK İLANLAR
  // --------------------------------------------------------------------------
  const notifications = useMemo(() => {
    const items = [];
    for (const job of activeJobs) {
      const daysLeft = daysUntilDeadline(job.deadline);
      const isRelevant = job.matchInfo.matched || job.matchInfo.partial;

      if (daysLeft !== null && daysLeft >= 0 && daysLeft <= 3) {
        items.push({
          id: `exp-${job.id}`,
          type: 'urgent',
          title: `Son Başvuru Yaklaşıyor (${daysLeft === 0 ? 'Bugün Son Gün!' : `${daysLeft} gün kaldı`})`,
          body: `${job.institution} - ${job.title} (${job.city})`,
          job
        });
      }

      if (isRelevant) {
        items.push({
          id: `match-${job.id}`,
          type: 'match',
          title: 'Profilinizle Uyumlu Kayıtlı İlan',
          body: `${job.title} (${job.city}) — ${job.matchInfo.reasons[0] || 'Kriterlerinizle örtüşüyor.'}`,
          job
        });
      }
    }
    return items;
  }, [activeJobs]);

  // --------------------------------------------------------------------------
  // KİMLİK DOĞRULAMA İŞLEMLERİ
  // --------------------------------------------------------------------------
  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const email = authEmail.trim().toLowerCase();
    let signedIntoExistingEmailAccount = false;
    try {
      if (authMode === 'login') {
        await signInWithEmailAndPassword(auth, email, authPassword);
        showToast('Hesabınıza başarıyla giriş yapıldı.', 'success');
      } else {
        if (auth.currentUser?.isAnonymous) {
          const credential = EmailAuthProvider.credential(email, authPassword);
          try {
            await linkWithCredential(auth.currentUser, credential);
          } catch (linkError) {
            if (linkError?.code !== 'auth/credential-already-in-use') throw linkError;
            await signInWithEmailAndPassword(auth, email, authPassword);
            signedIntoExistingEmailAccount = true;
          }
        } else {
          await createUserWithEmailAndPassword(auth, email, authPassword);
        }
        showToast(
          signedIntoExistingEmailAccount
            ? 'Bu e-posta ile hesabınız zaten var; mevcut hesabınıza giriş yapıldı.'
            : 'Yeni hesabınız oluşturuldu.',
          'success'
        );
      }
      setAuthModalOpen(false);
      setAuthEmail('');
      setAuthPassword('');
    } catch (err) {
      const messages = {
        'auth/invalid-email': 'E-posta adresini kontrol edip yeniden deneyin.',
        'auth/user-not-found': 'Bu e-posta ile kayıtlı hesap bulunamadı. Kayıt olduysanız aynı giriş yöntemini kullanın.',
        'auth/wrong-password': 'Parola hatalı. Yeniden deneyin.',
        'auth/invalid-credential': 'E-posta veya parola hatalı. Google ile kayıt olduysanız “Google ile giriş yap” seçeneğini kullanın.',
        'auth/email-already-in-use': 'Bu e-posta ile bir hesap zaten var. Giriş moduna geçip mevcut hesabınızla oturum açın.',
        'auth/weak-password': 'Daha güçlü ve en az 6 karakterli bir parola seçin.',
        'auth/too-many-requests': 'Çok fazla deneme yapıldı. Bir süre sonra tekrar deneyin.',
        'auth/network-request-failed': 'Bağlantı kurulamadı. İnternet bağlantınızı kontrol edip yeniden deneyin.'
      };
      setAuthError(messages[err?.code] || 'Giriş yapılamadı. Bilgileri ve seçtiğiniz giriş yöntemini kontrol edip tekrar deneyin.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setAuthError('');
    setAuthLoading(true);
    const isAnonymousUser = auth.currentUser?.isAnonymous;
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
      if (isAnonymousUser) {
        await linkWithPopup(auth.currentUser, provider);
        showToast('Google hesabınız mevcut profilinize bağlandı.', 'success');
      } else {
        await signInWithPopup(auth, provider);
        showToast('Google hesabınızla giriş yaptınız.', 'success');
      }
      setAuthModalOpen(false);
      setAuthEmail('');
      setAuthPassword('');
    } catch (err) {
      if (err?.code === 'auth/operation-not-allowed') {
        setAuthError('Google ile giriş henüz etkin değil. Firebase Console → Authentication → Giriş yöntemi bölümünden Google sağlayıcısını etkinleştirin.');
      } else if (err?.code === 'auth/unauthorized-domain') {
        setAuthError('Bu site Google girişi için Firebase’de yetkili alan adları listesine eklenmeli.');
      } else if (isAnonymousUser && (err?.code === 'auth/credential-already-in-use' || err?.code === 'auth/account-exists-with-different-credential')) {
        const credential = GoogleAuthProvider.credentialFromError(err);
        if (credential) {
          try {
            await signInWithCredential(auth, credential);
            showToast('Bu Google hesabıyla kayıtlı hesabınız bulundu ve açıldı.', 'success');
            setAuthModalOpen(false);
            setAuthEmail('');
            setAuthPassword('');
            return;
          } catch (signInError) {
            setAuthError('Bu Google hesabı zaten kayıtlı. Giriş yöntemini yeniden deneyin.');
          }
        } else {
          setAuthError('Bu Google hesabı zaten kayıtlı. Google ile giriş seçeneğini yeniden deneyin.');
        }
      } else if (err?.code === 'auth/credential-already-in-use' || err?.code === 'auth/account-exists-with-different-credential') {
        setAuthError('Bu Google hesabı zaten başka bir hesapla bağlantılı. Lütfen o hesapla giriş yapın.');
      } else if (err?.code === 'auth/popup-blocked') {
        setAuthError('Tarayıcı giriş penceresini engelledi. Açılır pencerelere izin verip yeniden deneyin.');
      } else if (err?.code === 'auth/network-request-failed') {
        setAuthError('Bağlantı kurulamadı. İnternet bağlantınızı kontrol edip yeniden deneyin.');
      } else if (err?.code !== 'auth/popup-closed-by-user' && err?.code !== 'auth/cancelled-popup-request') {
        setAuthError(err?.message || 'Google ile giriş sırasında bir hata oluştu.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showToast('Oturum kapatıldı.', 'info');
    } catch (err) {
      showToast('Çıkış yapılırken hata oluştu.', 'error');
    }
  };

  // --------------------------------------------------------------------------
  // RESMÎ İLAN KAYDETME (SAHTE VERİ YOK - KULLANICI DOĞRULAMALI RESMÎ URL)
  // --------------------------------------------------------------------------
  const handleAddOfficialJob = async (e) => {
    e.preventDefault();
    if (!user) return;

    const cleanUrl = newJob.officialUrl.trim();
    if (!cleanUrl.startsWith('https://') && !cleanUrl.startsWith('http://')) {
      showToast('Lütfen http:// veya https:// ile başlayan geçerli bir resmî kurum bağlantısı girin.', 'error');
      return;
    }

    // Tekilleştirme kontrolü
    const normalized = normalizeUrlHash(cleanUrl);
    const duplicate = [...jobs, ...automatedJobs].find((j) => normalizeUrlHash(j.officialUrl) === normalized);
    if (duplicate) {
      showToast('Bu resmî bağlantı sistemde zaten kayıtlı (Tekilleştirme koruması).', 'error');
      return;
    }

    setSavingJob(true);
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'jobs'), {
        title: newJob.title.trim(),
        institution: newJob.institution.trim(),
        city: newJob.city,
        educationField: newJob.educationField,
        kpssRequirement: newJob.kpssRequirement.trim(),
        kpssMinScore: newJob.kpssMinScore ? parseFloat(newJob.kpssMinScore) : null,
        certificatesRequired: newJob.certificatesRequired.trim(),
        driverLicense: newJob.driverLicense,
        deadline: newJob.deadline,
        sourceName: newJob.sourceName,
        officialUrl: cleanUrl,
        urlHash: normalized,
        createdBy: user.uid,
        createdAt: serverTimestamp()
      });

      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'schedulerLogs'), {
        level: 'INFO',
        message: `Resmî ilan kaydı eklendi: "${newJob.title.trim()}" (${newJob.institution.trim()})`,
        createdAt: serverTimestamp()
      });

      setNewJob({
        title: '',
        institution: '',
        city: 'Adana',
        educationField: 'Genel Lise / Tüm Ortaöğretim Alanları',
        kpssRequirement: 'KPSS P94 (Ortaöğretim)',
        kpssMinScore: '',
        certificatesRequired: '',
        driverLicense: 'Yok',
        deadline: '',
        sourceName: 'Kariyer Kapısı Kamu İlanları',
        officialUrl: ''
      });
      setAddJobModalOpen(false);
      showToast('Resmî ilan veritabanına başarıyla kaydedildi.', 'success');
    } catch (err) {
      showToast(`İlan kaydedilemedi: ${err.message}`, 'error');
    } finally {
      setSavingJob(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'jobs', jobId));
      showToast('İlan kaydı silindi.', 'info');
    } catch (err) {
      showToast('Bu ilanı yalnızca ekleyen kullanıcı silebilir.', 'error');
    }
  };

  // --------------------------------------------------------------------------
  // KAYNAK ERİŞİLEBİLİRLİK KONTROLÜ (DÜRÜST CORS / HTTP DURUM KAYDI)
  // --------------------------------------------------------------------------
  const handleVerifySourceReachability = async (sourceId, url, label) => {
    if (!user) return;
    setProbingSourceId(sourceId);
    const sourceDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'sourceChecks', sourceId);
    const logsCol = collection(db, 'artifacts', appId, 'public', 'data', 'schedulerLogs');

    try {
      // Tarayıcı güvenlik modeli (CORS) gereği çoğu .gov.tr / .bel.tr ucu dış JS fetch'e kapalıdır.
      // Bunu sahte "canlı" göstermek yerine gerçek tarayıcı erişim sonucunu dürüstçe kaydediyoruz.
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(url, { method: 'HEAD', mode: 'cors', signal: controller.signal });
      clearTimeout(timeout);

      await setDoc(
        sourceDocRef,
        {
          lastCheckedAt: serverTimestamp(),
          lastProbeResult: `HTTP ${res.status} - Doğrudan CORS Erişimi Açık`,
          reachableFromBrowser: true
        },
        { merge: true }
      );
      await addDoc(logsCol, {
        level: 'INFO',
        message: `Kaynak kontrolü başarılı (${label}): HTTP ${res.status}`,
        createdAt: serverTimestamp()
      });
      showToast(`${label} doğrudan erişim yanıtı verdi (HTTP ${res.status}).`, 'success');
    } catch (err) {
      await setDoc(
        sourceDocRef,
        {
          lastCheckedAt: null,
          lastFailedCheckAt: serverTimestamp(),
          lastProbeResult: 'Tarayıcı CORS Politikası / Sunucu Kısıtı (Otomatik çekim sunucu gerektirir)',
          reachableFromBrowser: false
        },
        { merge: true }
      );
      await addDoc(logsCol, {
        level: 'WARN',
        message: `Kaynak tarayıcıdan çekilemedi (${label}): Resmî sunucu CORS/erişim kısıtı aktif. Doğrudan tarayıcı sekmesinden açılmalıdır.`,
        createdAt: serverTimestamp()
      });
      showToast(`${label}: Tarayıcıdan otomatik veri çekilemiyor (CORS/Erişim kısıtı). Resmî bağlantıyı yeni sekmede açabilirsiniz.`, 'info');
    } finally {
      setProbingSourceId(null);
    }
  };

  // --------------------------------------------------------------------------
  // PROFİL VE ÖZEL BELGE KASASI İŞLEMLERİ
  // --------------------------------------------------------------------------
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main'),
        {
          ...userProfile,
          updatedAt: serverTimestamp()
        },
        { merge: true }
      );
      showToast('Aday profiliniz güvenle güncellendi.', 'success');
    } catch (err) {
      showToast(`Profil kaydedilemedi: ${err.message}`, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleDocumentUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (!storage || storageInitError) {
      showToast('Güvenli depolama alanı şu an yapılandırılmamış; dosya yükleme kapalı.', 'error');
      return;
    }

    if (user.isAnonymous) {
      showToast('Özel belge yüklemek için lütfen e-posta hesabınızla giriş yapın.', 'error');
      setAuthModalOpen(true);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showToast('Dosya boyutu en fazla 10 MB olabilir.', 'error');
      return;
    }

    setUploadingDoc(true);
    try {
      const safeFileName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const storagePath = `users/${user.uid}/documents/${safeFileName}`;
      const fileRef = ref(storage, storagePath);

      await uploadBytes(fileRef, file, {
        contentType: file.type,
        customMetadata: {
          ownerUid: user.uid,
          category: docCategory
        }
      });

      const downloadUrl = await getDownloadURL(fileRef);
      await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'documents'), {
        fileName: file.name,
        category: docCategory,
        storagePath,
        downloadUrl,
        sizeBytes: file.size,
        contentType: file.type,
        uploadedAt: serverTimestamp()
      });

      showToast('Belge şifreli TLS bağlantısıyla özel alanınıza yüklendi.', 'success');
    } catch (err) {
      showToast(`Belge yüklenemedi (Depolama yetkisi veya kova hatası): ${err.message}`, 'error');
    } finally {
      setUploadingDoc(false);
      e.target.value = '';
    }
  };

  const handleDeleteDocument = async (docItem) => {
    if (!user) return;
    try {
      if (storage && docItem.storagePath) {
        const fileRef = ref(storage, docItem.storagePath);
        await deleteObject(fileRef).catch(() => {});
      }
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'documents', docItem.id));
      showToast('Belge özel depolama alanından kalıcı olarak silindi.', 'info');
    } catch (err) {
      showToast(`Belge silinirken hata oluştu: ${err.message}`, 'error');
    }
  };

  // --------------------------------------------------------------------------
  // ŞEHİR KARŞILAŞTIRMA RESMÎ VERİ KAYDI (VERİ UYDURMA YOK)
  // --------------------------------------------------------------------------
  const openCityMetricEditor = (cityName) => {
    const existing = cityMetrics[cityName] || {};
    setCityMetricForm({
      populationText: existing.populationText || '',
      populationSource: existing.populationSource || 'TÜİK Adrese Dayalı Nüfus Kayıt Sistemi (ADNKS)',
      populationDate: existing.populationDate || '',
      weatherAirText: existing.weatherAirText || '',
      weatherAirSource: existing.weatherAirSource || 'Meteoroloji Genel Müdürlüğü (MGM) / ÇŞİDB Hava Kalitesi',
      weatherAirDate: existing.weatherAirDate || '',
      rentText: existing.rentText || '',
      rentSource: existing.rentSource || '',
      rentDate: existing.rentDate || '',
      costOfLivingText: existing.costOfLivingText || '',
      costOfLivingSource: existing.costOfLivingSource || '',
      costOfLivingDate: existing.costOfLivingDate || '',
      safetyText: existing.safetyText || '',
      safetySource: existing.safetySource || '',
      safetyDate: existing.safetyDate || ''
    });
    setEditingCityMetric(cityName);
  };

  const handleSaveCityMetric = async (e) => {
    e.preventDefault();
    if (!user || !editingCityMetric) return;
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'cityMetrics', editingCityMetric),
        {
          ...cityMetricForm,
          cityName: editingCityMetric,
          updatedBy: user.uid,
          updatedAt: serverTimestamp()
        },
        { merge: true }
      );
      showToast(`${editingCityMetric} için kaynaklı resmi gösterge kaydı güncellendi.`, 'success');
      setEditingCityMetric(null);
    } catch (err) {
      showToast(`Kayıt hatası: ${err.message}`, 'error');
    }
  };

  // --------------------------------------------------------------------------
  // DOSYA İNDİRME YARDIMCISI (BACKEND & FIRESTORE KURALLARI)
  // --------------------------------------------------------------------------
  const downloadTextFile = (filename, content) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Filtrelenmiş 81 İl Dizini
  const filteredProvinces = useMemo(() => {
    return TURKEY_PROVINCES.filter((p) => {
      if (regionFilter && p.region !== regionFilter) return false;
      if (provinceSearch.trim()) {
        const q = provinceSearch.toLowerCase();
        if (!p.name.toLowerCase().includes(q) && !p.plate.includes(q)) return false;
      }
      return true;
    });
  }, [provinceSearch, regionFilter]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
          <p className="text-sm text-slate-300 font-medium">İşPusulam güvenlik ve veritabanı bağlantısı başlatılıyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* BİLDİRİM TOAST */}
      {toastMessage && (
      <div className="fixed bottom-4 left-3 right-3 sm:left-auto sm:right-4 z-50 mx-auto max-w-md bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-slate-700 flex items-start gap-3 animate-fade-in">
          {toastMessage.type === 'error' ? (
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          ) : toastMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <Info className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
          )}
          <p className="text-sm leading-snug">{toastMessage.text}</p>
        </div>
      )}

      {/* ANA ÜST MENÜ (NAVBAR) */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
              <Briefcase className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-none">İşPusulam</h1>
              <p className="hidden sm:block text-[11px] text-slate-500 mt-0.5 truncate">Resmî İlan Takip & Şehir Karşılaştırma</p>
            </div>
          </div>

          {/* Masaüstü Sekmeler */}
          <nav className="hidden lg:flex items-center gap-1">
            {[
              { id: 'jobs', label: 'İlan Takibi', icon: Briefcase, badge: activeJobs.length },
              { id: 'cities', label: 'Şehir Karşılaştırma', icon: BarChart3 },
              { id: 'profile', label: 'Profil & Tercihler', icon: ShieldCheck }
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                  {typeof item.badge === 'number' && (
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded-full ${
                        isActive ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Sağ İşlemler: Bildirimler & Oturum */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              onClick={() => setNotifDrawerOpen(!notifDrawerOpen)}
              className="relative p-2.5 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label="Bildirimler"
            >
              <Bell className="w-5 h-5" />
              {notifications.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {notifications.length}
                </span>
              )}
            </button>

            {user && !user.isAnonymous ? (
              <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">
                <div className="text-right">
                  <p className="text-xs font-semibold text-slate-800 truncate max-w-[140px]">
                    {user.email || 'Kayıtlı Kullanıcı'}
                  </p>
                  <p className="text-[10px] text-emerald-600 font-medium">Doğrulanmış Oturum</p>
                </div>
                <button
                  onClick={handleSignOut}
                  className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Çıkış Yap"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAuthModalOpen(true)}
                aria-label="Giriş yap veya hesap oluştur"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs sm:text-sm font-medium hover:bg-slate-800 transition-colors"
              >
                <LogIn className="w-4 h-4" />
                <span className="hidden sm:inline">Giriş / Kayıt</span>
              </button>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
              aria-label="Menü"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobil Menü */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
            {[
              { id: 'jobs', label: `İlan Takibi (${activeJobs.length})`, icon: Briefcase },
              { id: 'cities', label: 'Şehir Karşılaştırma', icon: BarChart3 },
              { id: 'profile', label: 'Profil & Tercihler', icon: ShieldCheck }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                    activeTab === item.id ? 'bg-emerald-50 text-emerald-700' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* BİLDİRİM ÇEKMECESİ */}
      {notifDrawerOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/40 flex justify-end" onClick={() => setNotifDrawerOpen(false)}>
          <div
            className="w-full max-w-md bg-white h-full shadow-2xl p-5 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-emerald-600" />
                <h2 className="font-bold text-slate-900">Site İçi Bildirimler</h2>
              </div>
              <button onClick={() => setNotifDrawerOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
              <strong>E-posta Bildirim Durumu:</strong>{' '}
              {userProfile.emailNotifications
                ? 'Tercihiniz açık kaydedildi. Otomatik arka plan e-posta gönderimi için harici SMTP/SendGrid sunucu fonksiyonu gereklidir.'
                : 'Kapalı (Profil sekmesinden tercih belirleyebilirsiniz).'}
            </div>

            <div className="flex-1 overflow-y-auto mt-4 space-y-3">
              {notifications.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-sm">
                  Şu an profilinizle eşleşen veya son başvuru tarihi 3 gün içine girmiş kayıtlı ilan bulunmuyor.
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3.5 rounded-xl border ${
                      n.type === 'urgent'
                        ? 'bg-amber-50/70 border-amber-200'
                        : 'bg-emerald-50/60 border-emerald-200'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-900">{n.title}</p>
                    <p className="text-xs text-slate-700 mt-1">{n.body}</p>
                    <a
                      href={n.job.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline mt-2"
                    >
                      <span>Resmî İlanı Aç</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ANA İÇERİK ALANI */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-4 py-4 sm:py-6">
        {/* ================================================================== */}
        {/* SEKME 1: İLAN TAKİBİ (SAHTE VERİ YOK, TEKİLLEŞTİRME, RESMÎ LİNK) */}
        {/* ================================================================== */}
        {activeTab === 'jobs' && (
          <div className="space-y-6">
            <section className="lg:hidden rounded-2xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-800 p-5 sm:p-6 text-white shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-200">İşPusulam · Tercih Asistanı</p>
              <h2 className="mt-2 text-xl sm:text-2xl font-bold leading-tight">Başvurmadan önce sana uygun ilanları gör.</h2>
              <p className="mt-2 text-sm text-emerald-50/90">Profilini oluştur, illeri ve ilanları seç, uygunluk açıklamalarını karşılaştır.</p>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  onClick={() => setActiveTab('profile')}
                  className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 p-3 text-left hover:bg-white/15"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15 text-xs font-bold">01</span>
                  <span><strong className="block text-sm">Profilini gir</strong><span className="text-xs text-emerald-100">KPSS, eğitim, il</span></span>
                </button>
                <button
                  onClick={() => document.getElementById('job-filters')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                  className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 p-3 text-left hover:bg-white/15"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15 text-xs font-bold">02</span>
                  <span><strong className="block text-sm">İlanını seç</strong><span className="text-xs text-emerald-100">Şehir ve kaynak filtrele</span></span>
                </button>
                <button
                  onClick={() => {
                    setFilterOnlyMatching(true);
                    document.getElementById('job-filters')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 p-3 text-left hover:bg-white/15"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15 text-xs font-bold">03</span>
                  <span><strong className="block text-sm">Uygunluğu gör</strong><span className="text-xs text-emerald-100">Eşleşme ve uyarıları incele</span></span>
                </button>
              </div>
            </section>

            {/* Üst Başlık ve İlan Ekleme */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Resmî İş ve Kamu Personel İlanları</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Süresi dolan ilanlar otomatik olarak açık listeden çıkarılır. Başvurular doğrudan kurumun resmî adresine yönlendirilir.
                </p>
              </div>
              <button
                onClick={() => setAddJobModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Resmî İlan Ekle / İçe Aktar</span>
              </button>
            </div>

            {/* Filtre Çubuğu */}
            <div id="job-filters" className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3 scroll-mt-28">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Unvan, kurum veya sertifika ara..."
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <select
                  value={filterCity}
                  onChange={(e) => setFilterCity(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Tüm Şehirler (81 İl + Türkiye Geneli)</option>
                  <option value="Türkiye Geneli">Türkiye Geneli</option>
                  {TURKEY_PROVINCES.map((p) => (
                    <option key={p.plate} value={p.name}>
                      {p.plate} - {p.name}
                    </option>
                  ))}
                </select>

                <select
                  value={filterSource}
                  onChange={(e) => setFilterSource(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Tüm Resmî Kaynaklar</option>
                  <option value="ÖSYM KPSS Ortaöğretim">ÖSYM KPSS Ortaöğretim</option>
                  <option value="Kariyer Kapısı Kamu İlanları">Kariyer Kapısı Kamu İlanları</option>
                  <option value="İŞKUR Açık İş İlanları">İŞKUR Açık İş İlanları</option>
                  <option value="Belediye Resmî İlan Sayfası">Belediye Resmî İlan Sayfası</option>
                  <option value="T.C. Resmî Gazete">T.C. Resmî Gazete</option>
                </select>

                <select
                  value={filterEducation}
                  onChange={(e) => setFilterEducation(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Tüm Eğitim / Lise Alanları</option>
                  {EDUCATION_FIELDS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setJobSubTab('active')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      jobSubTab === 'active'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Açık İlanlar ({activeJobs.length})
                  </button>
                  <button
                    onClick={() => setJobSubTab('expired')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      jobSubTab === 'expired'
                        ? 'bg-slate-800 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Süresi Geçenler / Arşiv ({expiredJobs.length})
                  </button>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filterOnlyMatching}
                    onChange={(e) => setFilterOnlyMatching(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Yalnızca profilime uygun ilanları göster</span>
                </label>
              </div>
            </div>

            {/* İlan Listesi veya Dürüst Boş Durum */}
            {displayedJobs.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
                  <Database className="w-6 h-6" />
                </div>
                <div className="max-w-xl mx-auto space-y-2">
                  <h3 className="text-base font-bold text-slate-900">
                    {jobSubTab === 'active'
                      ? 'Veritabanında Henüz Kayıtlı Açık Resmî İlan Bulunmuyor'
                      : 'Süresi Geçmiş Arşiv İlanı Bulunmuyor'}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    İşPusulam politikası gereği sisteme <strong>hiçbir sahte, deneme veya örnek (seed) ilan yüklenmemiştir</strong>.
                    Ayrıca ÖSYM, Kariyer Kapısı ve İŞKUR portalları oturum/CAPTCHA korumalı olduğu için tarayıcıdan otomatik kazıma yapılmaz.
                  </p>
                  <p className="text-xs text-slate-500">
                    Takip etmek istediğiniz gerçek bir resmî duyurunun bağlantısını aşağıdaki düğmeden ekleyerek profil eşleştirmesi ve son tarih hatırlatmalarını hemen kullanabilirsiniz.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    onClick={() => setAddJobModalOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
                  >
                    <Plus className="w-4 h-4" />
                    <span>İlk Gerçek Resmî İlanı Ekle</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('sources')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200"
                  >
                    <Globe className="w-4 h-4" />
                    <span>81 İl Resmî Kurum Bağlantılarına Git</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {displayedJobs.map((job) => {
                  const daysLeft = daysUntilDeadline(job.deadline);
                  const requirementAnalysis = job.requirements;
                  const requirementValue = (key) => {
                    if (requirementAnalysis?.status === 'unavailable') return 'Duyuru metni okunamadı';
                    if (requirementAnalysis?.status === 'read') {
                      if (key === 'education') return requirementAnalysis.education.status === 'required'
                        ? requirementAnalysis.education.fields.join(' veya ')
                        : 'Duyuru metninde mezuniyet alanı belirtilmemiş';
                      if (key === 'kpss') return requirementAnalysis.kpss.status === 'required'
                        ? `${requirementAnalysis.kpss.requirement}${requirementAnalysis.kpss.minScore ? ` · Taban ${requirementAnalysis.kpss.minScore}` : ''}`
                        : requirementAnalysis.kpss.status === 'not_required' ? 'KPSS şartı aranmadığı belirtilmiş' : 'Duyuruda açık KPSS şartı bulunamadı';
                      if (key === 'certificates') return requirementAnalysis.certificates.status === 'required'
                        ? requirementAnalysis.certificates.items[0]
                        : requirementAnalysis.certificates.status === 'mentioned' ? `Belge/sertifika belirtilmiş: ${requirementAnalysis.certificates.items[0]}` : 'Duyuruda zorunlu belge şartı bulunamadı';
                      if (key === 'license') return requirementAnalysis.driverLicense.status === 'required' || requirementAnalysis.driverLicense.status === 'preferred'
                        ? `${requirementAnalysis.driverLicense.classes.join(' / ')} sınıfı${requirementAnalysis.driverLicense.status === 'preferred' ? ' (tercih)' : ''}`
                        : requirementAnalysis.driverLicense.evidence?.length ? 'Ehliyet geçiyor; sınıfı çıkarılamadı' : 'Duyuruda ehliyet sınıfı şartı bulunamadı';
                    }
                    const value = key === 'education' ? job.educationField
                      : key === 'kpss' ? job.kpssRequirement
                        : key === 'certificates' ? job.certificatesRequired : job.driverLicense;
                    return isUnknownCriterion(value) ? 'İlan metni analiz sırasını bekliyor' : value;
                  };
                  const requirementEvidence = (key) => {
                    if (requirementAnalysis?.status !== 'read') return '';
                    if (key === 'education') return requirementAnalysis.education.evidence?.[0] || '';
                    if (key === 'kpss') return requirementAnalysis.kpss.evidence?.[0] || '';
                    if (key === 'certificates') return requirementAnalysis.certificates.evidence?.[0] || '';
                    return requirementAnalysis.driverLicense.evidence?.[0] || '';
                  };
                  return (
                    <div
                      key={job.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-emerald-300 transition-all"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        <div className="space-y-2.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">
                              {job.sourceName}
                            </span>
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200">
                              <MapPin className="w-3 h-3" />
                              {job.city}
                            </span>
                            {job.isExpired ? (
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">
                                Süresi Doldu
                              </span>
                            ) : (
                              daysLeft !== null && (
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                    daysLeft <= 3
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-emerald-50 text-emerald-700'
                                  }`}
                                >
                                  Son Başvuru: {formatDateTR(job.deadline)} ({daysLeft === 0 ? 'Bugün' : `${daysLeft} gün`})
                                </span>
                              )
                            )}
                          </div>

                          <div>
                            <h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
                            <p className="text-sm font-medium text-slate-600 flex items-center gap-1.5 mt-0.5">
                              <Building2 className="w-4 h-4 text-slate-400" />
                              <span>{job.recordType === 'third-party-listing' ? 'Kurum bilgisi ilan ayrıntısında' : job.institution}</span>
                            </p>
                          </div>

                          {/* Nitelikler */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-1 text-xs">
                            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                              <span className="text-slate-500 block">Eğitim / Alan</span>
                              <span className="font-semibold text-slate-800">{requirementValue('education')}</span>
                              {requirementEvidence('education') && <span className="block mt-1 text-[11px] text-slate-500">“{requirementEvidence('education')}”</span>}
                            </div>
                            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                              <span className="text-slate-500 block">KPSS Şartı</span>
                              <span className="font-semibold text-slate-800">{requirementValue('kpss')}</span>
                              {requirementEvidence('kpss') && <span className="block mt-1 text-[11px] text-slate-500">“{requirementEvidence('kpss')}”</span>}
                            </div>
                            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                              <span className="text-slate-500 block">Sertifika / Özel Şart</span>
                              <span className="font-semibold text-slate-800">{requirementValue('certificates')}</span>
                              {requirementEvidence('certificates') && <span className="block mt-1 text-[11px] text-slate-500">“{requirementEvidence('certificates')}”</span>}
                            </div>
                            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                              <span className="text-slate-500 block">Ehliyet Sınıfı</span>
                              <span className="font-semibold text-slate-800">{requirementValue('license')}</span>
                              {requirementEvidence('license') && <span className="block mt-1 text-[11px] text-slate-500">“{requirementEvidence('license')}”</span>}
                            </div>
                          </div>

                          {(requirementAnalysis?.secondarySourceName || job.recordType === 'third-party-listing') && (
                            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                              {job.recordType === 'third-party-listing'
                                ? `Şart analizi ${job.sourceName} ilan ayrıntısından çıkarıldı. Başvuru öncesi kurumun resmî duyurusuyla karşılaştırın.`
                                : `Resmî duyuruda bulunmayan koşullar ${requirementAnalysis.secondarySourceName} kaynağından tamamlandı.`}
                              {requirementAnalysis?.secondarySourceUrl && (
                                <> <a className="underline font-semibold" href={requirementAnalysis.secondarySourceUrl} target="_blank" rel="noopener noreferrer">Kaynak ayrıntısı</a></>
                              )}
                            </p>
                          )}

                          {/* Profil Uygunluk Açıklaması (Garanti Vermez) */}
                          {(job.matchInfo.reasons.length > 0 || job.matchInfo.warnings.length > 0) && (
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                              <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                <span>
                                  {job.matchInfo.matched ? 'Profilinizle uyumlu görünüyor' : job.matchInfo.partial ? 'Bazı koşullar uyuyor; uyarılar var' : 'Profil karşılaştırması'}
                                  {' · '}{job.recordType === 'third-party-listing' ? 'İkincil ilan kaynağına dayalı bilgilendirme; resmî başvuru değerlendirmesi değildir.' : 'Duyuru metnine dayalı bilgilendirme, resmî başvuru değerlendirmesi değildir.'}
                                </span>
                              </p>
                              <ul className="space-y-1 text-xs text-slate-700 pl-5 list-disc">
                                {job.matchInfo.reasons.map((r, idx) => (
                                  <li key={`r-${idx}`} className="text-emerald-800">
                                    {r}
                                  </li>
                                ))}
                                {job.matchInfo.warnings.map((w, idx) => (
                                  <li key={`w-${idx}`} className="text-amber-800">
                                    {w}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        {/* Sağ Aksiyon Butonları */}
                        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-end gap-2 shrink-0">
                          <a
                            href={job.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
                          >
                            <span>{job.recordType === 'third-party-listing' && job.officialUrl === job.sourceUrl ? `${job.sourceName} İlan Ayrıntısı` : 'Resmî Sitede Başvur'}</span>
                            <ExternalLink className="w-4 h-4" />
                          </a>
                          {job.createdBy === user?.uid && (
                            <button
                              onClick={() => handleDeleteJob(job.id)}
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50 border border-rose-200"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Kaydı Sil</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================================================================== */}
        {/* SEKME 2: KAYNAK YÖNETİMİ & 81 İL KURUM DİZİNİ                     */}
        {/* ================================================================== */}
        {activeTab === 'sources' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">Resmî Kaynak Yönetimi ve 81 İl Kurum Dizini</h2>
              <p className="text-sm text-slate-600 mt-1">
                Her gün merkezi resmî kaynaklar ve 81 il belediyesinin açık duyuru sayfaları kontrol edilir. Giriş, CAPTCHA veya erişim kısıtları aşılmaz; sonuçlar kaynak bazında burada görünür.
              </p>
            </div>

            {jobFeedMeta && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-900">Son otomatik tarama</h3>
                  <span className="text-xs text-slate-500">{jobFeedMeta.updatedAt ? new Date(jobFeedMeta.updatedAt).toLocaleString('tr-TR') : 'İlk otomatik tarama henüz yapılmadı'}</span>
                </div>
                <p className="text-sm text-slate-700">
                  {jobFeedMeta.scannedSources}/{jobFeedMeta.sourceCount} kaynağa erişildi · {jobFeedMeta.sourceErrors.length} kaynak erişilemedi · {automatedJobs.length} duyuru bağlantısı listede
                </p>
                {jobFeedMeta.sourceErrors.length > 0 && (
                  <details className="text-sm text-rose-800">
                    <summary className="cursor-pointer font-semibold">Erişilemeyen kaynakları göster</summary>
                    <ul className="mt-2 space-y-1 list-disc pl-5 text-xs">
                      {jobFeedMeta.sourceErrors.map((error) => (
                        <li key={`${error.source}-${error.url}`}>
                          {error.source}: {error.message}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
                <p className="text-xs text-slate-500">Bir kaynağa erişilmiş olması, o sayfada açık ilan bulunduğu veya tüm ilan şartlarının çıkarıldığı anlamına gelmez.</p>
              </div>
            )}

            {/* Merkezi Kamu Kaynakları Tablosu */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70">
                <h3 className="font-bold text-slate-900 text-base">Kamu İlan Kaynakları</h3>
              </div>
              <div className="divide-y divide-slate-200">
                {CORE_OFFICIAL_SOURCES.map((src) => {
                  const meta = sourcesMeta[src.id];
                  const scanResult = jobFeedMeta?.sourceResults?.find((result) => result.id === src.id);
                  return (
                    <div key={src.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1.5 max-w-3xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-bold text-slate-900">{src.name}</h4>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              src.statusType === 'blocked'
                                ? 'bg-rose-100 text-rose-800'
                                : src.statusType === 'restricted'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-sky-100 text-sky-800'
                            }`}
                          >
                            {src.accessStatus}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          <strong>{src.sourceType === 'secondary' ? 'İkincil kaynak URL' : 'Kaynak URL'}:</strong>{' '}
                          <a
                            href={src.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-700 hover:underline break-all"
                          >
                            {src.officialUrl}
                          </a>
                        </p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                          <span>
                            <strong>Bağlantı Yöntemi:</strong> {src.connectionMethod}
                          </span>
                          {scanResult ? (
                            <span className={scanResult.ok ? 'text-emerald-700' : 'text-rose-700'}>
                              <strong>Son tarama:</strong> {scanResult.ok ? `${scanResult.pagesFetched} sayfa, ${scanResult.linksFound} bağlantı` : scanResult.error}
                            </span>
                          ) : (
                            <span><strong>Son tarama:</strong> henüz çalışmadı</span>
                          )}
                          {meta?.lastCheckedAt && <span><strong>Site içi kontrol:</strong> {formatDateTimeTR(meta.lastCheckedAt)}</span>}
                        </div>
                        {meta?.lastProbeResult && (
                          <p className="text-xs text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md inline-block">
                            Son Durum Notu: {meta.lastProbeResult}
                          </p>
                        )}
                        <p className="text-xs text-slate-500 italic">{src.legalNote}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          onClick={() => handleVerifySourceReachability(src.id, src.officialUrl, src.name)}
                          disabled={probingSourceId === src.id}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${probingSourceId === src.id ? 'animate-spin' : ''}`} />
                          <span>Erişim Durumunu Test Et</span>
                        </button>
                        <a
                          href={src.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                        >
                          <span>{src.sourceType === 'secondary' ? 'İlan Kaynağını Aç' : 'Resmî Sayfayı Aç'}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 81 İl Belediye ve Valilik Resmî Dizin Tablosu */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">81 İl Belediyeleri & Valilik Resmî Kurum Dizini</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    81 il belediye adresi, son otomatik erişim sonucu ve sistemdeki ilan sayıları.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={provinceSearch}
                    onChange={(e) => setProvinceSearch(e.target.value)}
                    placeholder="İl adı veya plaka ara..."
                    className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <select
                    value={regionFilter}
                    onChange={(e) => setRegionFilter(e.target.value)}
                    className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="">Tüm Bölgeler</option>
                    <option value="Akdeniz">Akdeniz</option>
                    <option value="Doğu Anadolu">Doğu Anadolu</option>
                    <option value="Ege">Ege</option>
                    <option value="Güneydoğu Anadolu">Güneydoğu Anadolu</option>
                    <option value="İç Anadolu">İç Anadolu</option>
                    <option value="Karadeniz">Karadeniz</option>
                    <option value="Marmara">Marmara</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4">Plaka / İl</th>
                      <th className="py-3 px-4">Bölge</th>
                      <th className="py-3 px-4">Belediye Resmî URL</th>
                      <th className="py-3 px-4">Bağlantı Yöntemi & Durum</th>
                      <th className="py-3 px-4">Aktif İlan</th>
                      <th className="py-3 px-4 text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredProvinces.map((prov) => {
                      const count = activeCityJobCounts[prov.name] || 0;
                      const scanResult = jobFeedMeta?.sourceResults?.find((result) => result.id === `belediye-${prov.plate}`);
                      return (
                        <tr key={prov.plate} className="hover:bg-slate-50/80">
                          <td className="py-3 px-4 font-semibold text-slate-900">
                            {prov.plate} - {prov.name}
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-600">{prov.region}</td>
                          <td className="py-3 px-4 text-xs">
                            <a
                              href={prov.muniUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-emerald-700 hover:underline font-medium"
                            >
                              <span>{prov.muniUrl}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </td>
                          <td className="py-3 px-4 text-xs">
                            <span className={`px-2 py-0.5 rounded-md ${scanResult ? (scanResult.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800') : 'bg-slate-100 text-slate-700'}`}>
                              {scanResult ? (scanResult.ok ? `Tarandı · ${scanResult.pagesFetched} sayfa · ${scanResult.linksFound} bağlantı` : `Erişilemedi · ${scanResult.error}`) : 'Tarama henüz çalışmadı'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-xs font-bold text-slate-800">{count} ilan</td>
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => {
                                setNewJob((prev) => ({
                                  ...prev,
                                  city: prov.name,
                                  institution: `${prov.name} Belediyesi`,
                                  sourceName: 'Belediye Resmî İlan Sayfası',
                                  officialUrl: prov.muniUrl
                                }));
                                setAddJobModalOpen(true);
                              }}
                              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
                            >
                              + İlan Kaydet
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* SEKME 3: ŞEHİR KARŞILAŞTIRMASI (VERİ UYDURMA YASAK)                */}
        {/* ================================================================== */}
        {activeTab === 'cities' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">81 İl Resmî Kaynaklı Şehir Karşılaştırması</h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Kira, yaşam maliyeti, güvenlik, hava kalitesi, nüfus ve aktif ilan sayısı kıyaslaması. Her göstergede kaynak, yöntem ve güncelleme tarihi zorunludur.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href="https://data.tuik.gov.tr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold hover:bg-slate-200"
                  >
                    <span>TÜİK Veri Portalı</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="https://www.mgm.gov.tr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold hover:bg-slate-200"
                  >
                    <span>MGM Hava Durumu</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Şeffaflık İlkesi (Veri Uydurulmaz):</strong> TÜİK, MGM veya İçişleri Bakanlığı açık API uçları tarayıcı ortamına doğrudan bağlı olmadığında kira, yaşam maliyeti veya güvenlik için tahmini puan/rakam üretilmez. Yalnızca sistemdeki gerçek ilan sayıları ve kaynağı belirtilerek girilen resmî veriler gösterilir.
                </div>
              </div>

              {/* Karşılaştırılacak İlleri Seçme */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                {[0, 1, 2].map((slotIdx) => (
                  <div key={slotIdx}>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {slotIdx + 1}. Karşılaştırma İli
                    </label>
                    <select
                      value={compareCities[slotIdx]}
                      onChange={(e) => {
                        const copy = [...compareCities];
                        copy[slotIdx] = e.target.value;
                        setCompareCities(copy);
                      }}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white font-medium"
                    >
                      {TURKEY_PROVINCES.map((p) => (
                        <option key={p.plate} value={p.name}>
                          {p.plate} - {p.name} ({p.tuikCode})
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            {/* Karşılaştırma Kartları */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {compareCities.map((cityName, idx) => {
                const prov = TURKEY_PROVINCES.find((p) => p.name === cityName) || TURKEY_PROVINCES[0];
                const metric = cityMetrics[cityName] || {};
                const jobCount = activeCityJobCounts[cityName] || 0;

                const metricRows = [
                  {
                    label: 'Sistemdeki Aktif İlan Sayısı',
                    value: `${jobCount} açık ilan`,
                    source: 'İşPusulam Firestore Veritabanı (Canlı Sayım)',
                    method: 'Süresi geçmemiş tekil ilanların il bazlı toplamı',
                    date: 'Anlık / Canlı',
                    hasData: true
                  },
                  {
                    label: 'Nüfus / Kalabalıklık',
                    value: metric.populationText || 'Doğrulanmış Resmî Kıyas Verisi Bağlı Değil (Veri Uydurulmadı)',
                    source: metric.populationSource || 'TÜİK ADNKS (Harici Bağlantı Bekleniyor)',
                    method: 'İl toplam nüfusu ve nüfus yoğunluğu (kişi/km²)',
                    date: metric.populationDate || 'Güncelleme girilmedi',
                    hasData: Boolean(metric.populationText)
                  },
                  {
                    label: 'Hava Durumu / Hava Kalitesi',
                    value: metric.weatherAirText || 'Doğrulanmış Resmî Kıyas Verisi Bağlı Değil (Veri Uydurulmadı)',
                    source: metric.weatherAirSource || 'MGM & ÇŞİDB Ulusal Hava Kalitesi İzleme Ağı',
                    method: 'Resmî istasyon sıcaklık ve PM10/PM2.5 ölçümü',
                    date: metric.weatherAirDate || 'Güncelleme girilmedi',
                    hasData: Boolean(metric.weatherAirText)
                  },
                  {
                    label: 'Kira Göstergesi',
                    value: metric.rentText || 'Doğrulanmış Resmî Kıyas Verisi Bağlı Değil (Veri Uydurulmadı)',
                    source: metric.rentSource || 'TÜİK TÜFE Gerçek Kira Endeksi / Resmî Bülten',
                    method: 'Güvenilir açık kıyas API bağlantısı yoksa tahmini rakam gösterilmez',
                    date: metric.rentDate || 'Güncelleme girilmedi',
                    hasData: Boolean(metric.rentText)
                  },
                  {
                    label: 'Yaşam Maliyeti',
                    value: metric.costOfLivingText || 'Doğrulanmış Resmî Kıyas Verisi Bağlı Değil (Veri Uydurulmadı)',
                    source: metric.costOfLivingSource || 'TÜİK Bölgesel Fiyat Düzeyi Endeksleri',
                    method: 'Resmî endeks verisi girilmedikçe puan üretilmez',
                    date: metric.costOfLivingDate || 'Güncelleme girilmedi',
                    hasData: Boolean(metric.costOfLivingText)
                  },
                  {
                    label: 'Güvenlik Göstergesi',
                    value: metric.safetyText || 'Doğrulanmış Resmî Kıyas Verisi Bağlı Değil (Veri Uydurulmadı)',
                    source: metric.safetySource || 'TÜİK Adalet İstatistikleri / İçişleri Resmî Raporları',
                    method: 'Doğrulanmamış endeks veya subjektif güvenlik puanı üretilmez',
                    date: metric.safetyDate || 'Güncelleme girilmedi',
                    hasData: Boolean(metric.safetyText)
                  }
                ];

                return (
                  <div key={`${cityName}-${idx}`} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
                      <div>
                        <span className="text-xs text-emerald-400 font-semibold">
                          Plaka {prov.plate} • TÜİK {prov.tuikCode}
                        </span>
                        <h3 className="text-lg font-bold">{prov.name}</h3>
                      </div>
                      <button
                        onClick={() => openCityMetricEditor(prov.name)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700"
                      >
                        Resmî Veri Gir
                      </button>
                    </div>

                    <div className="p-4 space-y-3 flex-1">
                      {metricRows.map((row, rIdx) => (
                        <div key={rIdx} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-700">{row.label}</span>
                            <span className="text-[11px] text-slate-400">{row.date}</span>
                          </div>
                          <p
                            className={`text-sm font-semibold ${
                              row.hasData ? 'text-slate-900' : 'text-slate-500 italic text-xs'
                            }`}
                          >
                            {row.value}
                          </p>
                          <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-200/60 space-y-0.5">
                            <p>
                              <strong>Kaynak:</strong> {row.source}
                            </p>
                            <p>
                              <strong>Yöntem:</strong> {row.method}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================================================================== */}
        {/* SEKME 4: KULLANICI PROFİLİ & ÖZEL ERİŞİMLİ BELGE KASASI             */}
        {/* ================================================================== */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 gap-6">
            {/* Sol 2 Kolon: Aday Profili */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Aday Profili ve Eşleştirme Kriterleri</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Gizlilik gereği T.C. Kimlik Numarası kesinlikle talep edilmez ve saklanmaz.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  KVKK Uyumlu Alan
                </span>
              </div>

              <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                {user?.isAnonymous && (
                  <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
                    Profiliniz Gmail girişi olmadan bu tarayıcıdaki anonim hesabınıza kaydedilir. Tarayıcı verileri silinirse veya başka cihaza geçerseniz bu profile erişemezsiniz. İsterseniz daha sonra e-posta ve parola ile hesap oluşturarak profilinizi aynı hesaba bağlayabilirsiniz.
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Ad Soyad / Rumuz</label>
                    <input
                      type="text"
                      value={userProfile.displayName}
                      onChange={(e) => setUserProfile({ ...userProfile, displayName: e.target.value })}
                      placeholder="Örn: Ahmet Yılmaz"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      KPSS Ortaöğretim Puanı (P94)
                    </label>
                    <input
                      type="number"
                      step="0.001"
                      min="0"
                      max="100"
                      value={userProfile.kpssScore}
                      onChange={(e) => setUserProfile({ ...userProfile, kpssScore: e.target.value })}
                      placeholder="Örn: 78.450"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Lise / Ortaöğretim Mezuniyet Alanı
                    </label>
                    <select
                      value={userProfile.educationField}
                      onChange={(e) => setUserProfile({ ...userProfile, educationField: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                    >
                      {EDUCATION_FIELDS.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Sürücü Belgesi (Ehliyet) Sınıfı</label>
                    <select
                      value={userProfile.driverLicense}
                      onChange={(e) => setUserProfile({ ...userProfile, driverLicense: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                    >
                      {DRIVER_LICENSES.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">İkamet İli</label>
                    <select
                      value={userProfile.residenceCity}
                      onChange={(e) => setUserProfile({ ...userProfile, residenceCity: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                    >
                      {TURKEY_PROVINCES.map((p) => (
                        <option key={p.plate} value={p.name}>
                          {p.plate} - {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">Meslek / Kadro Tercihleri</label>
                        <span className="text-[11px] text-slate-500">İlan eşleştirmesi için istediğiniz kadroları tek tek seçin.</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-500">{selectedRoleValues.length} seçili</span>
                        <button
                          type="button"
                          onClick={() => setUserProfile((previous) => {
                            const current = splitProfileSelections(previous.preferredRoles);
                            const allSelected = PREFERRED_ROLE_OPTIONS.every((role) => current.includes(role));
                            return { ...previous, preferredRoles: (allSelected ? [] : [...new Set([...current, ...PREFERRED_ROLE_OPTIONS])]).join(', ') };
                          })}
                          className="px-2.5 py-1 rounded-md border border-emerald-300 bg-emerald-50 text-emerald-800 text-[11px] font-semibold hover:bg-emerald-100"
                        >
                          {PREFERRED_ROLE_OPTIONS.every((role) => selectedRoleSet.has(role)) ? 'Seçimi temizle' : 'Tümünü seç'}
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-52 overflow-y-auto rounded-lg border border-slate-200 bg-white p-2">
                      {[...PREFERRED_ROLE_OPTIONS, ...selectedRoleValues.filter((role) => !PREFERRED_ROLE_OPTIONS.includes(role))].map((role) => (
                        <label key={role} className="flex items-start gap-2 rounded-md px-2 py-1.5 text-xs text-slate-700 hover:bg-slate-50 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedRoleSet.has(role)}
                            onChange={(e) => updateProfileSelection('preferredRoles', role, e.target.checked)}
                            className="mt-0.5 rounded text-emerald-600"
                          />
                          <span>{role}{!PREFERRED_ROLE_OPTIONS.includes(role) ? ' (önceden kayıtlı)' : ''}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Sahip Olunan Sertifikalar & Belgeler</label>
                      <span className="text-[11px] text-slate-500">Sahip olduğunuz belgeleri listeden işaretleyin.</span>
                    </div>
                    <span className="text-[11px] text-slate-500">{selectedCertificateValues.length} seçili</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 max-h-52 overflow-y-auto rounded-lg border border-slate-200 bg-white p-2">
                    {[...CERTIFICATE_OPTIONS, ...selectedCertificateValues.filter((item) => !CERTIFICATE_OPTIONS.includes(item))].map((certificate) => (
                      <label key={certificate} className="flex items-start gap-2 rounded-md px-2 py-1.5 text-xs text-slate-700 hover:bg-slate-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedCertificateSet.has(certificate)}
                          onChange={(e) => updateProfileSelection('certificates', certificate, e.target.checked, true)}
                          className="mt-0.5 rounded text-emerald-600"
                        />
                        <span>{certificate}{!CERTIFICATE_OPTIONS.includes(certificate) ? ' (önceden kayıtlı)' : ''}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Takip Edilen İller */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-xs font-semibold text-slate-700">Takip Edilen İller</label>
                    <span className="text-[11px] text-slate-500">{(userProfile.followedCities || []).length}/81 il seçili</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {(userProfile.followedCities || []).map((c) => (
                      <span
                        key={c}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200"
                      >
                        <span>{c}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setUserProfile({
                              ...userProfile,
                              followedCities: userProfile.followedCities.filter((item) => item !== c)
                            })
                          }
                          className="hover:text-rose-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 max-w-xl">
                    <select
                      value={followedCityInput}
                      onChange={(e) => setFollowedCityInput(e.target.value)}
                      className="min-w-0 flex-1 px-3 py-1.5 text-sm rounded-lg border border-slate-300 bg-white"
                    >
                      {TURKEY_PROVINCES.map((p) => (
                        <option key={p.plate} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        if (!userProfile.followedCities.includes(followedCityInput)) {
                          setUserProfile({
                            ...userProfile,
                            followedCities: [...userProfile.followedCities, followedCityInput]
                          });
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-semibold hover:bg-slate-700"
                    >
                      İl Ekle
                    </button>
                    <button
                      type="button"
                      disabled={(userProfile.followedCities || []).length === TURKEY_PROVINCES.length}
                      onClick={() => {
                        const selectedCities = new Set(userProfile.followedCities || []);
                        TURKEY_PROVINCES.forEach((province) => selectedCities.add(province.name));
                        setUserProfile({ ...userProfile, followedCities: [...selectedCities] });
                      }}
                      className="px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 disabled:opacity-50"
                    >
                      Tüm İlleri Ekle
                    </button>
                  </div>
                </div>

                {/* E-posta Bildirimi Tercihi */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(userProfile.emailNotifications)}
                      onChange={(e) => setUserProfile({ ...userProfile, emailNotifications: e.target.checked })}
                      className="mt-1 rounded text-emerald-600"
                    />
                    <div className="text-xs">
                      <span className="font-bold text-slate-900 block">
                        Yeni ve süresi yaklaşan uygun ilanlar için e-posta bildirimi almak istiyorum
                      </span>
                      <span className="text-slate-500 block mt-0.5">
                        Not: Site içi bildirimler anında çalışır; arka planda otomatik e-posta gönderimi için sunucu tarafında SMTP/SendGrid anahtarı yapılandırılmalıdır.
                      </span>
                    </div>
                  </label>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {savingProfile ? 'Kaydediliyor...' : 'Profili Veritabanına Kaydet'}
                  </button>
                </div>
              </form>
            </div>

          </div>
        )}

        {/* ================================================================== */}
        {/* SEKME 5: SUNUCU ZAMANLAYICISI & SİSTEM MİMARİSİ RAPORU             */}
        {/* ================================================================== */}
        {activeTab === 'scheduler' && (
          <div className="space-y-6">
            {/* Dürüst Sistem Durumu Kartı */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 mb-2">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Zamanlayıcı Durumu: Kurulu Değil / Pasif</span>
                  </span>
                  <h2 className="text-xl font-bold text-slate-900">
                    Europe/Istanbul Pazartesi–Cumartesi 07:00 Arka Plan Zamanlayıcısı
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Bu web arayüzü bir tarayıcı istemcisidir. Tarayıcı kapatıldığında arka planda 07:00 cron görevi çalışmaz; bu nedenle görev <strong>kurulu olmadığı halde aktifmiş gibi gösterilmez</strong>.
                  </p>
                </div>
              </div>

              {/* Hangi Özellik Gerçekten Çalışıyor / Kalan Engeller Matrisi */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                  <h3 className="text-sm font-bold text-emerald-950 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Şu An Gerçekten Çalışan Bileşenler</span>
                  </h3>
                  <ul className="text-xs text-emerald-900 space-y-1.5 list-disc pl-4">
                    <li>
                      <strong>Gerçek Veritabanı (Cloud Firestore):</strong> Eklediğiniz tüm resmî ilanlar, profil ayarları ve şehir metrikleri kalıcı olarak saklanır.
                    </li>
                    <li>
              <strong>Gerçek Kimlik Doğrulama (Firebase Auth):</strong> E-posta/parola ile oturum yönetimi çalışır.
                    </li>
                    <li>
                      <strong>Tekilleştirme ve Süre Filtresi:</strong> Aynı URL tekrar eklenemez; son tarihi geçen ilanlar açık listeden otomatik çıkarılır.
                    </li>
                    <li>
                      <strong>Profil-İlan Uygunluk Analizi & Site İçi Bildirim:</strong> KPSS puanı, mezuniyet alanı, ehliyet ve il bazlı açıklamalı eşleşme çalışır.
                    </li>
                    <li>
                      <strong>81 İl Resmî Kurum Dizini:</strong> Tüm 81 ilin doğrulanmış belediye bağlantıları aktif ve erişilebilirdir.
                    </li>
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
                  <h3 className="text-sm font-bold text-amber-950 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>Kalan Teknik & Hukuki Engeller (Harici Kurulum Gerektirenler)</span>
                  </h3>
                  <ul className="text-xs text-amber-900 space-y-1.5 list-disc pl-4">
                    <li>
                      <strong>07:00 Cron Sunucu İşçisi:</strong> Sürekli açık bir Node.js sunucusu (VPS / Cloud Run / Render) ve Firebase Service Account JSON anahtarı gerektirir.
                    </li>
                    <li>
                      <strong>İŞKUR / Kariyer Kapısı / ÖSYM Otomatik Kazıma:</strong> İŞKUR CAPTCHA, Kariyer Kapısı e-Devlet oturumu kullanır; kullanım koşulları gereği aşılmaz.
                    </li>
                    <li>
                      <strong>Otomatik E-posta Gönderimi:</strong> SendGrid, Resend veya kurumsal SMTP anahtarı gerektirir.
                    </li>
                    <li>
                      <strong>TÜİK / MGM Canlı Kıyas Rakamları:</strong> Kurumsal açık veri API anahtarları bağlanana kadar tahmini kira/güvenlik rakamı üretilmez.
                    </li>
                  </ul>
                </div>
              </div>

              {/* İndirilebilir Sunucu Kurulum Dosyaları */}
              <div className="p-4 rounded-xl bg-slate-900 text-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-emerald-400" />
                    <span>Bağımsız Sunucu Zamanlayıcısı ve Güvenlik Kuralları Dosyaları</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Kendi sunucunuzda Pazartesi-Cumartesi 07:00 (Europe/Istanbul) cron işçisini ayağa kaldırmak için hazır Node.js ve Firestore güvenlik dosyalarını indirin.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={() => downloadTextFile('ispusulam-cron-worker.js', BACKEND_WORKER_CODE)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>cron-worker.js İndir</span>
                  </button>
                  <button
                    onClick={() => downloadTextFile('firestore.rules', FIRESTORE_RULES_CODE)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold hover:bg-slate-700"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>firestore.rules İndir</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Geçmiş ve Hata Kayıtları (Audit Logs) */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-base">Sistem Geçmişi ve Kaynak Kontrol Kayıtları</h3>
                <span className="text-xs text-slate-500">Son {schedulerLogs.length} kayıt</span>
              </div>
              <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
                {schedulerLogs.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    Henüz kaydedilmiş bir kaynak kontrolü veya sistem işlem kaydı bulunmuyor.
                  </div>
                ) : (
                  schedulerLogs.map((log) => (
                    <div key={log.id} className="px-5 py-3 flex items-start justify-between gap-4 text-xs">
                      <div className="flex items-start gap-2.5">
                        <span
                          className={`px-2 py-0.5 rounded font-mono font-bold shrink-0 ${
                            log.level === 'ERROR' || log.level === 'CRITICAL'
                              ? 'bg-rose-100 text-rose-800'
                              : log.level === 'WARN'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {log.level || 'INFO'}
                        </span>
                        <span className="text-slate-800">{log.message}</span>
                      </div>
                      <span className="text-slate-400 shrink-0">{formatDateTimeTR(log.createdAt)}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ==================================================================== */}
      {/* MODAL 1: RESMÎ İLAN EKLEME / İÇE AKTARMA                            */}
      {/* ==================================================================== */}
      {addJobModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setAddJobModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Resmî İlan Kaydı Ekle</h3>
                <p className="text-xs text-slate-500">
                  Yalnızca gerçek resmî duyuru bağlantılarını kaydedin. Sahte veya deneme ilanı girmeyiniz.
                </p>
              </div>
              <button onClick={() => setAddJobModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddOfficialJob} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">İlan Başlığı *</label>
                  <input
                    type="text"
                    required
                    value={newJob.title}
                    onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                    placeholder="Örn: Sözleşmeli Teknisyen / Zabıta Memuru Alımı"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Kurum Adı *</label>
                  <input
                    type="text"
                    required
                    value={newJob.institution}
                    onChange={(e) => setNewJob({ ...newJob, institution: e.target.value })}
                    placeholder="Örn: Adana Büyükşehir Belediyesi"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Şehir *</label>
                  <select
                    value={newJob.city}
                    onChange={(e) => setNewJob({ ...newJob, city: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="Türkiye Geneli">Türkiye Geneli</option>
                    {TURKEY_PROVINCES.map((p) => (
                      <option key={p.plate} value={p.name}>
                        {p.plate} - {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Resmî Kaynak *</label>
                  <select
                    value={newJob.sourceName}
                    onChange={(e) => setNewJob({ ...newJob, sourceName: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="ÖSYM KPSS Ortaöğretim">ÖSYM KPSS Ortaöğretim</option>
                    <option value="Kariyer Kapısı Kamu İlanları">Kariyer Kapısı Kamu İlanları</option>
                    <option value="İŞKUR Açık İş İlanları">İŞKUR Açık İş İlanları</option>
                    <option value="Belediye Resmî İlan Sayfası">Belediye Resmî İlan Sayfası</option>
                    <option value="T.C. Resmî Gazete">T.C. Resmî Gazete</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Son Başvuru Tarihi *</label>
                  <input
                    type="date"
                    required
                    value={newJob.deadline}
                    onChange={(e) => setNewJob({ ...newJob, deadline: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Eğitim / Mezuniyet Alanı</label>
                  <select
                    value={newJob.educationField}
                    onChange={(e) => setNewJob({ ...newJob, educationField: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                  >
                    {EDUCATION_FIELDS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">KPSS Puan Türü / Şartı</label>
                  <input
                    type="text"
                    value={newJob.kpssRequirement}
                    onChange={(e) => setNewJob({ ...newJob, kpssRequirement: e.target.value })}
                    placeholder="Örn: KPSS P94 / KPSS Şartı Yok"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Taban KPSS Puanı (Varsa)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={newJob.kpssMinScore}
                    onChange={(e) => setNewJob({ ...newJob, kpssMinScore: e.target.value })}
                    placeholder="Örn: 60"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ehliyet Şartı</label>
                  <select
                    value={newJob.driverLicense}
                    onChange={(e) => setNewJob({ ...newJob, driverLicense: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                  >
                    {DRIVER_LICENSES.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Sertifika / Özel Nitelik Şartları
                  </label>
                  <input
                    type="text"
                    value={newJob.certificatesRequired}
                    onChange={(e) => setNewJob({ ...newJob, certificatesRequired: e.target.value })}
                    placeholder="Örn: Özel Güvenlik Kimlik Kartı, MEB Onaylı Bilgisayar Sertifikası"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Doğrudan Resmî Başvuru / Duyuru Bağlantısı (URL) *
                  </label>
                  <input
                    type="url"
                    required
                    value={newJob.officialUrl}
                    onChange={(e) => setNewJob({ ...newJob, officialUrl: e.target.value })}
                    placeholder="https://isealimkariyerkapisi.cbiko.gov.tr/..."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setAddJobModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={savingJob}
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50"
                >
                  {savingJob ? 'Kaydediliyor...' : 'Resmî İlanı Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: ŞEHİR RESMÎ GÖSTERGE VERİSİ GİRİŞİ (KAYNAK ZORUNLU)         */}
      {/* ==================================================================== */}
      {editingCityMetric && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setEditingCityMetric(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{editingCityMetric} — Kaynaklı Resmî Gösterge Kaydı</h3>
                <p className="text-xs text-slate-500">
                  Yalnızca TÜİK, MGM veya resmî kurum bültenlerinden doğruladığınız değerleri kaynak ve tarihiyle girin.
                </p>
              </div>
              <button onClick={() => setEditingCityMetric(null)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCityMetric} className="space-y-3.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="font-bold text-slate-800">1. Nüfus / Kalabalıklık (TÜİK ADNKS)</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={cityMetricForm.populationText}
                    onChange={(e) => setCityMetricForm({ ...cityMetricForm, populationText: e.target.value })}
                    placeholder="Değer (Örn: 2.274.106 kişi)"
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={cityMetricForm.populationSource}
                    onChange={(e) => setCityMetricForm({ ...cityMetricForm, populationSource: e.target.value })}
                    placeholder="Resmî Kaynak"
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={cityMetricForm.populationDate}
                    onChange={(e) => setCityMetricForm({ ...cityMetricForm, populationDate: e.target.value })}
                    placeholder="Bülten Tarihi (Örn: Şubat 2026)"
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="font-bold text-slate-800">2. Hava Durumu / Hava Kalitesi (MGM / ÇŞİDB)</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={cityMetricForm.weatherAirText}
                    onChange={(e) => setCityMetricForm({ ...cityMetricForm, weatherAirText: e.target.value })}
                    placeholder="Değer (Örn: Yıllık ort. 19.2°C / İyi)"
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={cityMetricForm.weatherAirSource}
                    onChange={(e) => setCityMetricForm({ ...cityMetricForm, weatherAirSource: e.target.value })}
                    placeholder="Resmî Kaynak"
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={cityMetricForm.weatherAirDate}
                    onChange={(e) => setCityMetricForm({ ...cityMetricForm, weatherAirDate: e.target.value })}
                    placeholder="Tarih"
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="font-bold text-slate-800">3. Kira Göstergesi (Yalnızca Resmî Kaynak Varsa)</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={cityMetricForm.rentText}
                    onChange={(e) => setCityMetricForm({ ...cityMetricForm, rentText: e.target.value })}
                    placeholder="Değer (Boş bırakılırsa veri uydurulmaz)"
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={cityMetricForm.rentSource}
                    onChange={(e) => setCityMetricForm({ ...cityMetricForm, rentSource: e.target.value })}
                    placeholder="Resmî Kaynak Adı"
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={cityMetricForm.rentDate}
                    onChange={(e) => setCityMetricForm({ ...cityMetricForm, rentDate: e.target.value })}
                    placeholder="Güncelleme Tarihi"
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="font-bold text-slate-800">4. Yaşam Maliyeti & Güvenlik (Yalnızca Resmî Kaynak Varsa)</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={cityMetricForm.costOfLivingText}
                    onChange={(e) => setCityMetricForm({ ...cityMetricForm, costOfLivingText: e.target.value })}
                    placeholder="Yaşam Maliyeti Resmî Değer"
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={cityMetricForm.costOfLivingSource}
                    onChange={(e) => setCityMetricForm({ ...cityMetricForm, costOfLivingSource: e.target.value })}
                    placeholder="Yaşam Maliyeti Kaynağı & Tarihi"
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={cityMetricForm.safetyText}
                    onChange={(e) => setCityMetricForm({ ...cityMetricForm, safetyText: e.target.value })}
                    placeholder="Güvenlik Resmî İstatistik Değeri"
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={cityMetricForm.safetySource}
                    onChange={(e) => setCityMetricForm({ ...cityMetricForm, safetySource: e.target.value })}
                    placeholder="Güvenlik Kaynağı & Tarihi"
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCityMetric(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-medium"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                >
                  Kaynaklı Veriyi Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 3: KİMLİK DOĞRULAMA (E-POSTA/ŞİFRE & GOOGLE)                   */}
      {/* ==================================================================== */}
      {authModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          onClick={() => setAuthModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-4 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-lg font-bold text-slate-900">
                {authMode === 'login' ? 'İşPusulam Hesabına Giriş' : 'Yeni Hesap Oluştur'}
              </h3>
              <button onClick={() => setAuthModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
              Profiliniz başlangıçta anonim olarak kaydedilir. Google veya e-posta ile hesabınıza bağlayarak farklı cihazlardan da erişebilirsiniz. Google girişi, Google hesabınızdaki e-posta adresini kullanır. <strong>e-Devlet ya da İŞKUR parolanızı istemeyiz.</strong>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">{authError}</div>
            )}

            <form onSubmit={handleEmailAuth} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">E-posta Adresi</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="ornek@eposta.com"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Parola (En az 6 karakter)</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50"
              >
                {authLoading ? 'İşleniyor...' : authMode === 'login' ? 'Giriş Yap' : 'Kayıt Ol'}
              </button>
            </form>

            <div className="flex items-center gap-3 text-xs text-slate-400" aria-hidden="true">
              <span className="h-px flex-1 bg-slate-200" />
              <span>veya</span>
              <span className="h-px flex-1 bg-slate-200" />
            </div>

            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={authLoading}
              className="w-full py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
            >
              {authLoading ? 'İşleniyor...' : auth.currentUser?.isAnonymous ? 'Google hesabımla profili bağla' : 'Google ile giriş yap'}
            </button>

            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setAuthError('');
                }}
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                {authMode === 'login'
                  ? 'Henüz hesabınız yok mu? Yeni hesap oluşturun'
                  : 'Zaten hesabınız var mı? Giriş yapın'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ALT BİLGİ (FOOTER) */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            <strong>İşPusulam</strong> — Resmî Kamu ve Özel Sektör İlan Takip Sistemi. Hiçbir kurum adına otomatik başvuru yapılmaz, e-Devlet/İŞKUR şifresi ve T.C. Kimlik No toplanmaz.
          </p>
          <p className="shrink-0">Yerleştirme garantisi verilmez; tüm başvurular ilgili kurumun resmî adresinden yapılır.</p>
        </div>
      </footer>
    </div>
  );
}
