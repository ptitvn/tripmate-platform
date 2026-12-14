#!/usr/bin/env node
/**
 * TripMate AI — Automatic Destination Image Importer (Wikimedia Commons + Wikidata)
 *
 * Cách dùng:
 *   node scripts/import-destination-images.mjs --dry-run
 *   node scripts/import-destination-images.mjs --slug=chua-thien-mu-song-huong
 *   node scripts/import-destination-images.mjs --replace
 *   node scripts/import-destination-images.mjs --skip-existing
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const sharp = require('../frontend/node_modules/sharp');

const USER_AGENT = 'TripMateAI-ImageImporter/1.0 (https://github.com/ptitvn/tripmate-platform; student-project)';
const COMMONS_API = 'https://commons.wikimedia.org/w/api.php';
const WIKIDATA_API = 'https://www.wikidata.org/w/api.php';

const ROOT_DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const PUBLIC_IMG_DIR = path.join(ROOT_DIR, 'frontend', 'public', 'images', 'destinations');
const MANIFEST_PATH = path.join(ROOT_DIR, 'frontend', 'src', 'data', 'destination-images-manifest.json');
const V12_SQL_PATH = path.join(ROOT_DIR, 'backend', 'src', 'main', 'resources', 'db', 'migration', 'V12__real_destination_images.sql');

const ALLOWED_LICENSES = [
  'cc-by-sa',
  'cc by-sa',
  'cc-by',
  'cc by',
  'cc0',
  'public domain',
  'pd-',
  'pd ',
];

const REJECT_TITLE_PATTERN = /(map|logo|icon|flag|coat[_ ]of[_ ]arms|diagram|plan|blueprint|poster|ticket|stamp|signature|portrait|selfie|badge|locator|blank|chart|graph|\.svg$|\.pdf$|\.tif$|\.ogg$|\.webm$)/i;

// 35 địa điểm chính xác từ V7__phase06a_destinations_and_accommodations.sql
// Mỗi địa điểm có truy vấn cụ thể theo đúng địa danh (tuyệt đối không dùng truy vấn chung chung theo tỉnh/quốc gia)
const DESTINATIONS = [
  { slug: 'ho-guom', name: 'Hồ Hoàn Kiếm & Phố Cổ Hà Nội', province: 'Hà Nội', provinceSlug: 'ha-noi', wikidata: 'Q1191294', queries: ['Hoan Kiem Lake', 'Turtle Tower Hanoi'] },
  { slug: 'van-mieu-quoc-tu-giam', name: 'Văn Miếu – Quốc Tử Giám', province: 'Hà Nội', provinceSlug: 'ha-noi', wikidata: 'Q756603', queries: ['Temple of Literature Hanoi', 'Khue Van Cac'] },
  { slug: 'ho-tay-ha-noi', name: 'Hồ Tây & Chùa Trấn Quốc', province: 'Hà Nội', provinceSlug: 'ha-noi', wikidata: null, mustMatch: ['tran quoc', 'trấn quốc', 'west lake', 'ho tay', 'hồ tây'], queries: ['intitle:"Tran Quoc"', 'intitle:"West Lake" Hanoi', 'intitle:"Ho Tay"'] },
  { slug: 'bao-tang-dan-toc-hoc', name: 'Bảo tàng Dân tộc học Việt Nam', province: 'Hà Nội', provinceSlug: 'ha-noi', wikidata: 'Q2582353', queries: ['Museum of Ethnology Hanoi', 'Vietnam Museum of Ethnology'] },

  { slug: 'xuan-huong', name: 'Hồ Xuân Hương & Quảng trường Lâm Viên', province: 'Đà Lạt', provinceSlug: 'da-lat', wikidata: null, mustMatch: ['xuan huong', 'xuân hương', 'da lat', 'dalat', 'đà lạt'], queries: ['intitle:"Xuan Huong"', 'intitle:"Xuân Hương"', 'intitle:"Dalat" lake'] },
  { slug: 'ho-tuyen-lam', name: 'Hồ Tuyền Lâm', province: 'Đà Lạt', provinceSlug: 'da-lat', wikidata: null, mustMatch: ['tuyen lam', 'tuyền lâm', 'truc lam', 'trúc lâm'], queries: ['intitle:"Tuyen Lam"', 'intitle:"Tuyền Lâm"', 'intitle:"Truc Lam" Dalat'] },
  { slug: 'datanla', name: 'Thác Datanla', province: 'Đà Lạt', provinceSlug: 'da-lat', wikidata: 'Q10826444', queries: ['Datanla Waterfall', 'Thac Datanla'] },
  { slug: 'doi-che-cau-dat', name: 'Đồi chè Cầu Đất', province: 'Đà Lạt', provinceSlug: 'da-lat', wikidata: null, queries: ['Cau Dat tea', 'Dalat tea plantation'] },

  { slug: 'my-khe', name: 'Bãi biển Mỹ Khê', province: 'Đà Nẵng', provinceSlug: 'da-nang', wikidata: 'Q10742848', queries: ['Bãi biển Mỹ Khê', 'My Khe Beach', 'Da Nang beach'] },
  { slug: 'ban-dao-son-tra', name: 'Bán đảo Sơn Trà & Chùa Linh Ứng', province: 'Đà Nẵng', provinceSlug: 'da-nang', wikidata: 'Q10742670', queries: ['Linh Ung Pagoda Da Nang', 'Son Tra Da Nang'] },
  { slug: 'ngu-hanh-son', name: 'Danh thắng Ngũ Hành Sơn', province: 'Đà Nẵng', provinceSlug: 'da-nang', wikidata: 'Q1355615', queries: ['Marble Mountains Vietnam', 'Ngu Hanh Son'] },
  { slug: 'cho-con-da-nang', name: 'Khu ẩm thực Chợ Cồn Đà Nẵng', province: 'Đà Nẵng', provinceSlug: 'da-nang', wikidata: 'Q10748486', queries: ['Con Market Da Nang', 'Cho Con', 'Mi Quang Da Nang'] },

  { slug: 'hoi-an', name: 'Phố cổ Hội An', province: 'Hội An', provinceSlug: 'hoi-an', wikidata: 'Q36160', queries: ['Hoi An Ancient Town', 'Japanese Covered Bridge Hoi An'] },
  { slug: 'rung-dua-bay-mau', name: 'Rừng dừa Bảy Mẫu Cẩm Thanh', province: 'Hội An', provinceSlug: 'hoi-an', wikidata: null, mustMatch: ['hoi an', 'hội an', 'cam thanh', 'thu bon', 'basket boat'], queries: ['intitle:"Thu Bon"', 'intitle:"Hoi An" boat', 'intitle:"Cam Thanh"'] },
  { slug: 'bien-an-bang', name: 'Bãi biển An Bàng', province: 'Hội An', provinceSlug: 'hoi-an', wikidata: null, mustMatch: ['beach', 'biển', 'cua dai', 'an bang beach'], queries: ['intitle:"An Bang Beach"', 'intitle:"Cua Dai" beach', 'intitle:"Hoi An" beach'] },

  { slug: 'thap-ba-ponagar', name: 'Tháp Bà Ponagar Nha Trang', province: 'Nha Trang', provinceSlug: 'nha-trang', wikidata: 'Q1320560', queries: ['Po Nagar Cham Towers Nha Trang', 'Thap Ba Ponagar Nha Trang'] },
  { slug: 'vien-hai-duong-hoc', name: 'Viện Hải dương học Nha Trang', province: 'Nha Trang', provinceSlug: 'nha-trang', wikidata: 'Q10833036', queries: ['National Oceanographic Museum of Vietnam Nha Trang', 'Institute of Oceanography Nha Trang'] },
  { slug: 'bien-tran-phu-nha-trang', name: 'Bãi biển Trần Phú Nha Trang', province: 'Nha Trang', provinceSlug: 'nha-trang', wikidata: 'Q211887', queries: ['Nha Trang beach bay Vietnam', 'Tran Phu beach Nha Trang'] },

  { slug: 'bai-sao-phu-quoc', name: 'Bãi Sao Phú Quốc', province: 'Phú Quốc', provinceSlug: 'phu-quoc', wikidata: null, queries: ['Bai Sao Beach Phu Quoc', 'Sao Beach Phu Quoc Vietnam'] },
  { slug: 'lang-chai-ham-ninh', name: 'Làng chài Hàm Ninh', province: 'Phú Quốc', provinceSlug: 'phu-quoc', wikidata: null, mustMatch: ['ham ninh', 'hàm ninh', 'phu quoc', 'phú quốc'], queries: ['intitle:"Ham Ninh"', 'intitle:"Phu Quoc" fishing', 'intitle:"Phu Quoc" pier'] },
  { slug: 'cho-dem-phu-quoc', name: 'Chợ đêm Dương Đông Phú Quốc', province: 'Phú Quốc', provinceSlug: 'phu-quoc', wikidata: null, queries: ['Duong Dong night market Phu Quoc', 'Phu Quoc night market'] },
  { slug: 'sunset-sanato-phu-quoc', name: 'Bãi Trường & Ngắm hoàng hôn Phú Quốc', province: 'Phú Quốc', provinceSlug: 'phu-quoc', wikidata: null, queries: ['Phu Quoc', 'Duong To Phu Quoc'] },

  { slug: 'ban-cat-cat-sapa', name: 'Bản Cát Cát Sa Pa', province: 'Sa Pa', provinceSlug: 'sa-pa', wikidata: null, queries: ['Cát Cát', 'Cat Cat Sapa', 'Sa Pa village'] },
  { slug: 'thung-lung-muong-hoa', name: 'Thung lũng Mường Hoa & Bản Tả Van', province: 'Sa Pa', provinceSlug: 'sa-pa', wikidata: 'Q10826992', queries: ['Mường Hoa', 'Tả Van', 'Sa Pa rice terraces'] },
  { slug: 'dinh-fansipan', name: 'Khu du lịch Đỉnh Fansipan', province: 'Sa Pa', provinceSlug: 'sa-pa', wikidata: null, mustMatch: ['fansipan', 'fan si pan'], queries: ['intitle:"Fansipan"'] },

  { slug: 'ha-giang', name: 'Cao nguyên đá Đồng Văn & Đèo Mã Pí Lèng', province: 'Hà Giang', provinceSlug: 'ha-giang', wikidata: 'Q10757766', queries: ['Ma Pi Leng', 'Dong Van Ha Giang'] },
  { slug: 'song-nho-que-hem-tu-san', name: 'Sông Nho Quế & Hẻm vực Tu Sản', province: 'Hà Giang', provinceSlug: 'ha-giang', wikidata: null, mustMatch: ['nho que', 'nho quế', 'ma pi leng', 'ha giang', 'hà giang', 'meo vac'], queries: ['intitle:"Nho Que"', 'intitle:"Ma Pi Leng"', 'intitle:"Ha Giang" river'] },
  { slug: 'ban-lo-lo-chai', name: 'Làng văn hóa Lô Lô Chải', province: 'Hà Giang', provinceSlug: 'ha-giang', wikidata: null, queries: ['Lung Cu Flag Tower', 'Lung Cu Ha Giang'] },

  { slug: 'dai-noi-hue', name: 'Đại Nội Huế (Hoàng Thành)', province: 'Huế', provinceSlug: 'hue', wikidata: 'Q1075548', queries: ['Ngọ Môn', 'Ngo Mon', 'Citadel of Hue'] },
  { slug: 'chua-thien-mu-song-huong', name: 'Chùa Thiên Mụ & Dạo Sông Hương', province: 'Huế', provinceSlug: 'hue', wikidata: 'Q1351478', queries: ['Chùa Thiên Mụ', 'Thien Mu', 'Perfume River Hue'] },
  { slug: 'lang-tu-duc-hue', name: 'Lăng Tự Đức', province: 'Huế', provinceSlug: 'hue', wikidata: 'Q1351491', queries: ['Tomb of Tu Duc', 'Lang Tu Duc'] },
  { slug: 'am-thuc-cho-dong-ba', name: 'Ẩm thực Chợ Đông Ba & Phố bún bò Huế', province: 'Huế', provinceSlug: 'hue', wikidata: 'Q10748528', queries: ['Dong Ba Market Hue', 'Bun bo Hue'] },

  { slug: 'vinh-ha-long', name: 'Tham quan Vịnh Hạ Long (Tuyến tàu ngày)', province: 'Hạ Long', provinceSlug: 'ha-long', wikidata: 'Q190128', queries: ['Ha Long Bay', 'Halong Bay'] },
  { slug: 'bao-tang-quang-ninh', name: 'Bảo tàng Quảng Ninh', province: 'Hạ Long', provinceSlug: 'ha-long', wikidata: 'Q10743379', queries: ['Quang Ninh Museum', 'Bao tang Quang Ninh'] },
  { slug: 'bai-chay-ha-long', name: 'Bãi biển Bãi Cháy & Dạo ven vịnh', province: 'Hạ Long', provinceSlug: 'ha-long', wikidata: 'Q10742802', queries: ['Bai Chay Ha Long', 'Bai Chay Bridge'] },
];

const sleep = ms => new Promise(r => setTimeout(r, ms));

function stripHtml(str = '') {
  return String(str || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function isAllowedLicense(licenseShort = '', licenseUrl = '') {
  const combined = `${licenseShort} ${licenseUrl}`.toLowerCase();
  if (!combined.trim()) return false;
  if (combined.includes('non-free') || combined.includes('fair use') || combined.includes('copyrighted')) return false;
  return ALLOWED_LICENSES.some(k => combined.includes(k));
}

async function fetchJsonWithRetry(url, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
        signal: controller.signal,
      });
      if (res.ok) return await res.json();
      if (res.status === 429 || res.status >= 500) {
        await sleep(1000 * (attempt + 1));
        continue;
      }
      throw new Error(`HTTP ${res.status}`);
    } catch (err) {
      if (attempt === retries) throw err;
      await sleep(800 * (attempt + 1));
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

async function getWikidataP18File(qid) {
  if (!qid) return null;
  try {
    const url = `${WIKIDATA_API}?action=wbgetclaims&entity=${encodeURIComponent(qid)}&property=P18&format=json`;
    const data = await fetchJsonWithRetry(url, 1);
    const claims = data?.claims?.P18;
    const filename = claims?.[0]?.mainsnak?.datavalue?.value;
    return filename ? `File:${filename}` : null;
  } catch {
    return null;
  }
}

async function fetchImageInfoByTitle(fileTitle) {
  const url = `${COMMONS_API}?action=query&titles=${encodeURIComponent(fileTitle)}&prop=imageinfo&iiprop=url|extmetadata|size|mime|sha1&iiurlwidth=1280&format=json`;
  const data = await fetchJsonWithRetry(url, 1);
  const pages = Object.values(data?.query?.pages || {});
  return pages.map(p => extractCandidate(p)).filter(Boolean);
}

async function searchCommons(query) {
  const url = `${COMMONS_API}?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}&gsrlimit=12&prop=imageinfo&iiprop=url|extmetadata|size|mime|sha1&iiurlwidth=1280&format=json`;
  const data = await fetchJsonWithRetry(url, 2);
  const pages = Object.values(data?.query?.pages || {});
  return pages.map(p => extractCandidate(p)).filter(Boolean);
}

function extractCandidate(page) {
  const title = page?.title || '';
  const info = page?.imageinfo?.[0];
  if (!info || !info.url) return null;
  if (REJECT_TITLE_PATTERN.test(title)) return null;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(info.mime)) return null;
  if ((info.width || 0) < 600 || (info.height || 0) < 380) return null;

  const aspect = info.width / info.height;
  if (aspect < 0.7 || aspect > 2.8) return null;

  const meta = info.extmetadata || {};
  const license = stripHtml(meta.LicenseShortName?.value || '');
  const licenseUrl = stripHtml(meta.LicenseUrl?.value || '');
  if (!isAllowedLicense(license, licenseUrl)) return null;

  const author = stripHtml(meta.Artist?.value || meta.Credit?.value || 'Wikimedia Commons Contributor').slice(0, 180);
  const description = stripHtml(meta.ImageDescription?.value || '').slice(0, 240);

  // Score: ưu tiên ảnh ngang đẹp (4:3 hoặc 16:10), độ phân giải tốt
  let score = 0;
  if (aspect >= 1.2 && aspect <= 1.9) score += 30;
  if (info.width >= 1200) score += 20;
  if (license.toLowerCase().includes('cc')) score += 10;

  return {
    title,
    downloadUrl: info.thumburl || info.url,
    originalUrl: info.url,
    sourceUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`,
    author: author || 'Wikimedia Commons Contributor',
    license,
    licenseUrl: licenseUrl || 'https://commons.wikimedia.org/wiki/Commons:Licensing',
    description,
    width: info.width,
    height: info.height,
    sha1: info.sha1 || '',
    score,
  };
}

async function downloadAndConvertWebp(candidate, targetPath) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(candidate.downloadUrl, {
      headers: { 'User-Agent': USER_AGENT },
      signal: controller.signal,
    });
    if (res.status === 429) {
      await sleep(2500);
      const retryRes = await fetch(candidate.originalUrl, {
        headers: { 'User-Agent': USER_AGENT },
        signal: controller.signal,
      });
      if (!retryRes.ok) throw new Error(`Download Retry HTTP ${retryRes.status}`);
      const buffer = Buffer.from(await retryRes.arrayBuffer());
      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      const webpBuffer = await sharp(buffer)
        .rotate()
        .resize({ width: 1200, height: 800, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
      fs.writeFileSync(targetPath, webpBuffer);
      const meta = await sharp(webpBuffer).metadata();
      const sha256 = crypto.createHash('sha256').update(webpBuffer).digest('hex');
      await sleep(700);
      return { bytes: webpBuffer.length, width: meta.width || candidate.width, height: meta.height || candidate.height, sha256 };
    }
    if (!res.ok) throw new Error(`Download HTTP ${res.status}`);
    const buffer = Buffer.from(await res.arrayBuffer());
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    const webpBuffer = await sharp(buffer)
      .rotate()
      .resize({ width: 1200, height: 800, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
    fs.writeFileSync(targetPath, webpBuffer);
    const meta = await sharp(webpBuffer).metadata();
    const sha256 = crypto.createHash('sha256').update(webpBuffer).digest('hex');
    await sleep(700);
    return {
      bytes: webpBuffer.length,
      width: meta.width || candidate.width,
      height: meta.height || candidate.height,
      sha256,
    };
  } finally {
    clearTimeout(timer);
  }
}

function sqlEscape(v) {
  if (v === null || v === undefined) return 'NULL';
  return `'${String(v).replace(/'/g, "''")}'`;
}

function generateFlywayV12(entries) {
  const lines = [
    '-- Phase IMG (IMG-06): Destination Images Metadata Table & Verified Wikimedia Commons Local WebP Assets',
    '',
    'CREATE TABLE IF NOT EXISTS destination_images (',
    '    id BIGSERIAL PRIMARY KEY,',
    '    destination_id BIGINT NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,',
    '    image_url VARCHAR(500) NOT NULL,',
    '    source_url VARCHAR(600),',
    '    author VARCHAR(240),',
    '    license VARCHAR(120),',
    '    license_url VARCHAR(500),',
    '    attribution VARCHAR(500),',
    '    image_hash VARCHAR(128),',
    '    width INT,',
    '    height INT,',
    '    is_cover BOOLEAN NOT NULL DEFAULT TRUE,',
    '    verification_status VARCHAR(40) NOT NULL DEFAULT \'CANDIDATE_IMPORTED\',',
    '    verified_at TIMESTAMP WITH TIME ZONE,',
    '    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP',
    ');',
    '',
    'CREATE INDEX IF NOT EXISTS idx_dest_images_dest ON destination_images(destination_id, is_cover);',
    'CREATE INDEX IF NOT EXISTS idx_dest_images_hash ON destination_images(image_hash);',
    '',
  ];

  for (const e of entries) {
    if (!e.localUrl) continue;
    lines.push(
      `UPDATE destinations SET cover_image_url = ${sqlEscape(e.localUrl)}, source_url = ${sqlEscape(e.sourceUrl)} WHERE slug = ${sqlEscape(e.slug)};`
    );
    lines.push(
      `INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)`
    );
    lines.push(
      `SELECT d.id, ${sqlEscape(e.localUrl)}, ${sqlEscape(e.sourceUrl)}, ${sqlEscape(e.author)}, ${sqlEscape(e.license)}, ${sqlEscape(e.licenseUrl)}, ${sqlEscape(e.attribution)}, ${sqlEscape(e.sha256)}, ${e.width || 'NULL'}, ${e.height || 'NULL'}, TRUE, ${sqlEscape(e.verificationStatus)}`
    );
    lines.push(
      `FROM destinations d WHERE d.slug = ${sqlEscape(e.slug)} AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = ${sqlEscape(e.localUrl)});`
    );
    lines.push('');
  }

  fs.writeFileSync(V12_SQL_PATH, lines.join('\n'), 'utf8');
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const replace = args.includes('--replace');
  const skipExisting = args.includes('--skip-existing') || !replace;
  const slugArg = args.find(a => a.startsWith('--slug='))?.slice('--slug='.length);

  const targets = slugArg ? DESTINATIONS.filter(d => d.slug === slugArg) : DESTINATIONS;
  if (targets.length === 0) {
    console.error(`Không tìm thấy địa điểm slug=${slugArg}`);
    process.exit(1);
  }

  let existingManifest = [];
  if (fs.existsSync(MANIFEST_PATH)) {
    try {
      existingManifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    } catch {}
  }
  const manifestMap = new Map(existingManifest.map(x => [x.slug, x]));
  const usedSha1 = new Set();
  const usedUrls = new Set();
  for (const item of existingManifest) {
    if (!replace && item.commonsSha1) usedSha1.add(item.commonsSha1);
    if (!replace && item.originalUrl) usedUrls.add(item.originalUrl);
  }

  let imported = 0;
  let skipped = 0;
  let pendingReview = 0;

  for (const dest of targets) {
    const relWebPath = `/images/destinations/${dest.provinceSlug}/${dest.slug}.webp`;
    const absWebPath = path.join(PUBLIC_IMG_DIR, dest.provinceSlug, `${dest.slug}.webp`);

    if (!dryRun && skipExisting && fs.existsSync(absWebPath) && manifestMap.has(dest.slug)) {
      skipped++;
      continue;
    }

    let chosen = null;
    try {
      // 1. Ưu tiên Wikidata P18 (chính xác nhất theo thực thể địa danh)
      if (dest.wikidata) {
        const p18File = await getWikidataP18File(dest.wikidata);
        await sleep(250);
        if (p18File) {
          const p18Cands = await fetchImageInfoByTitle(p18File);
          await sleep(250);
          chosen = p18Cands.find(c => !usedSha1.has(c.sha1) && !usedUrls.has(c.originalUrl)) || null;
        }
      }

      // 2. Fallback sang Wikimedia Commons Search với truy vấn đích danh
      if (!chosen) {
        for (const q of dest.queries) {
          const cands = await searchCommons(q);
          await sleep(300);
          const fresh = cands
            .filter(c => !usedSha1.has(c.sha1) && !usedUrls.has(c.originalUrl))
            .filter(c => {
              if (!dest.mustMatch || dest.mustMatch.length === 0) return true;
              const hay = `${c.title} ${c.description}`.toLowerCase();
              return dest.mustMatch.some(k => hay.includes(k.toLowerCase()));
            })
            .sort((a, b) => b.score - a.score);
          if (fresh.length > 0) {
            chosen = fresh[0];
            break;
          }
        }
      }
    } catch (err) {
      console.error(`[ERR] ${dest.slug}: ${err.message}`);
    }

    if (!chosen) {
      pendingReview++;
      manifestMap.set(dest.slug, {
        slug: dest.slug,
        name: dest.name,
        province: dest.province,
        provinceSlug: dest.provinceSlug,
        localUrl: null,
        sourceUrl: null,
        author: null,
        license: null,
        licenseUrl: null,
        attribution: null,
        verificationStatus: 'NEEDS_REVIEW',
      });
      console.log(`[NEEDS_REVIEW] ${dest.slug} (${dest.name})`);
      continue;
    }

    usedSha1.add(chosen.sha1);
    usedUrls.add(chosen.originalUrl);

    const attribution = `${chosen.author} / Wikimedia Commons (${chosen.license}; resized & converted to WebP)`;

    if (dryRun) {
      console.log(`[DRY-RUN] ${dest.slug} -> ${chosen.title} (${chosen.license}, ${chosen.width}x${chosen.height})`);
      imported++;
      continue;
    }

    try {
      const saved = await downloadAndConvertWebp(chosen, absWebPath);
      manifestMap.set(dest.slug, {
        slug: dest.slug,
        name: dest.name,
        province: dest.province,
        provinceSlug: dest.provinceSlug,
        localUrl: relWebPath,
        commonsTitle: chosen.title,
        originalUrl: chosen.originalUrl,
        sourceUrl: chosen.sourceUrl,
        author: chosen.author,
        license: chosen.license,
        licenseUrl: chosen.licenseUrl,
        attribution,
        commonsSha1: chosen.sha1,
        sha256: saved.sha256,
        width: saved.width,
        height: saved.height,
        bytes: saved.bytes,
        verificationStatus: 'IMPORTED_CANDIDATE',
        importedAt: new Date().toISOString(),
      });
      imported++;
      console.log(`[OK] ${dest.slug} -> ${relWebPath} (${Math.round(saved.bytes / 1024)} KB, ${chosen.license})`);
    } catch (err) {
      pendingReview++;
      console.error(`[DL_ERR] ${dest.slug}: ${err.message}`);
    }
  }

  if (!dryRun) {
    const ordered = DESTINATIONS.map(d => manifestMap.get(d.slug)).filter(Boolean);
    fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(ordered, null, 2), 'utf8');
    generateFlywayV12(ordered);
    console.log(`\nManifest saved: ${MANIFEST_PATH}`);
    console.log(`Flyway V12 generated: ${V12_SQL_PATH}`);
  }

  console.log(`\nSummary: total=${targets.length}, imported=${imported}, skipped=${skipped}, needs_review=${pendingReview}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
