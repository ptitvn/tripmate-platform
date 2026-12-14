-- Phase IMG (IMG-06): Destination Images Metadata Table & Verified Wikimedia Commons Local WebP Assets

CREATE TABLE IF NOT EXISTS destination_images (
    id BIGSERIAL PRIMARY KEY,
    destination_id BIGINT NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
    image_url VARCHAR(500) NOT NULL,
    source_url VARCHAR(600),
    author VARCHAR(240),
    license VARCHAR(120),
    license_url VARCHAR(500),
    attribution VARCHAR(500),
    image_hash VARCHAR(128),
    width INT,
    height INT,
    is_cover BOOLEAN NOT NULL DEFAULT TRUE,
    verification_status VARCHAR(40) NOT NULL DEFAULT 'CANDIDATE_IMPORTED',
    verified_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_dest_images_dest ON destination_images(destination_id, is_cover);
CREATE INDEX IF NOT EXISTS idx_dest_images_hash ON destination_images(image_hash);

UPDATE destinations SET cover_image_url = '/images/destinations/ha-noi/ho-guom.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Hoan_Kiem_Lake_-_Hanoi,_Vietnam_-_DSC03691.JPG' WHERE slug = 'ho-guom';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/ha-noi/ho-guom.webp', 'https://commons.wikimedia.org/wiki/File:Hoan_Kiem_Lake_-_Hanoi,_Vietnam_-_DSC03691.JPG', 'Daderot', 'CC0', 'http://creativecommons.org/publicdomain/zero/1.0/deed.en', 'Daderot / Wikimedia Commons (CC0; resized & converted to WebP)', '736d2c3dc95e009739d2548672c3c0cce01f96c057cc601fcd72059a4c24bc02', 1200, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'ho-guom' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/ha-noi/ho-guom.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/ha-noi/van-mieu-quoc-tu-giam.webp', source_url = 'https://commons.wikimedia.org/wiki/File:V%C4%83n_Mi%E1%BA%BFu_-_Qu%E1%BB%91c_T%E1%BB%AD_Gi%C3%A1m_-_Khu%C3%AA_V%C4%83n_C%C3%A1c.png' WHERE slug = 'van-mieu-quoc-tu-giam';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/ha-noi/van-mieu-quoc-tu-giam.webp', 'https://commons.wikimedia.org/wiki/File:V%C4%83n_Mi%E1%BA%BFu_-_Qu%E1%BB%91c_T%E1%BB%AD_Gi%C3%A1m_-_Khu%C3%AA_V%C4%83n_C%C3%A1c.png', 'Đinh Văn Lực', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'Đinh Văn Lực / Wikimedia Commons (CC BY-SA 4.0; resized & converted to WebP)', 'b1d5b353ccb4989ecfaf69ea37196508a0e231c1d08e81aec62248e9d200ca34', 1200, 798, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'van-mieu-quoc-tu-giam' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/ha-noi/van-mieu-quoc-tu-giam.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/ha-noi/ho-tay-ha-noi.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Temple_Tr%E1%BA%A5n_Qu%E1%BB%91c_(1).jpg' WHERE slug = 'ho-tay-ha-noi';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/ha-noi/ho-tay-ha-noi.webp', 'https://commons.wikimedia.org/wiki/File:Temple_Tr%E1%BA%A5n_Qu%E1%BB%91c_(1).jpg', 'Guerinf', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'Guerinf / Wikimedia Commons (CC BY-SA 4.0; resized & converted to WebP)', '4bd9d86aeb94299bdfdc7c552ed3821d41dd987e34ddfc09779a91e5c857cc5d', 1027, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'ho-tay-ha-noi' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/ha-noi/ho-tay-ha-noi.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/ha-noi/bao-tang-dan-toc-hoc.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Tr%E1%BB%91ng_%C4%90%E1%BB%93ng_building,_Vietnam_Museum_of_Ethnology.jpg' WHERE slug = 'bao-tang-dan-toc-hoc';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/ha-noi/bao-tang-dan-toc-hoc.webp', 'https://commons.wikimedia.org/wiki/File:Tr%E1%BB%91ng_%C4%90%E1%BB%93ng_building,_Vietnam_Museum_of_Ethnology.jpg', 'Nam Hy Hoàng Phong', 'CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0', 'Nam Hy Hoàng Phong / Wikimedia Commons (CC BY 3.0; resized & converted to WebP)', 'd22c4cb0cbb74784244ef22a54b03f18d5e93974af878fe00bbe285d34ad439d', 1067, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'bao-tang-dan-toc-hoc' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/ha-noi/bao-tang-dan-toc-hoc.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/da-lat/xuan-huong.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Xuan_Huong_Lake.jpg' WHERE slug = 'xuan-huong';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/da-lat/xuan-huong.webp', 'https://commons.wikimedia.org/wiki/File:Xuan_Huong_Lake.jpg', 'Tu', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0', 'Tu / Wikimedia Commons (CC BY 2.0; resized & converted to WebP)', '88ae7f071814650a5cdf69c94f8c23c3c98f73b5bb63043db66f80162fc36cdf', 1200, 709, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'xuan-huong' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/da-lat/xuan-huong.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/da-lat/ho-tuyen-lam.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Ban_quan_ly_khu_du_lich_ho_Tuyen_Lam_01.jpg' WHERE slug = 'ho-tuyen-lam';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/da-lat/ho-tuyen-lam.webp', 'https://commons.wikimedia.org/wiki/File:Ban_quan_ly_khu_du_lich_ho_Tuyen_Lam_01.jpg', 'Diane Selwyn', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0', 'Diane Selwyn / Wikimedia Commons (CC BY-SA 3.0; resized & converted to WebP)', 'cfe02cbcd89b8202159c283faa6c199b8b6e767d67d7421692c44ed9c382a09c', 1067, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'ho-tuyen-lam' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/da-lat/ho-tuyen-lam.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/da-lat/datanla.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Vendor_at_Datanla_Waterfall,_Da_Lat.jpg' WHERE slug = 'datanla';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/da-lat/datanla.webp', 'https://commons.wikimedia.org/wiki/File:Vendor_at_Datanla_Waterfall,_Da_Lat.jpg', 'upyernoz', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0', 'upyernoz / Wikimedia Commons (CC BY 2.0; resized & converted to WebP)', '472af3e42156a4d94e007e9db3a599abd2c6df23faa864fc697ab50b99ba5c28', 1200, 791, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'datanla' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/da-lat/datanla.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/da-lat/doi-che-cau-dat.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Doi_che_Cau_Dat.jpg' WHERE slug = 'doi-che-cau-dat';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/da-lat/doi-che-cau-dat.webp', 'https://commons.wikimedia.org/wiki/File:Doi_che_Cau_Dat.jpg', 'Hmoong', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0', 'Hmoong / Wikimedia Commons (CC BY 2.0; resized & converted to WebP)', 'f5d0200803759415746b9508e9d3fe5fa9986e1f87b1d08c968ac2f2d4d6a6d4', 1156, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'doi-che-cau-dat' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/da-lat/doi-che-cau-dat.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/da-nang/my-khe.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Da-Nang_Vietnam_Fisher-boats-01.jpg' WHERE slug = 'my-khe';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/da-nang/my-khe.webp', 'https://commons.wikimedia.org/wiki/File:Da-Nang_Vietnam_Fisher-boats-01.jpg', 'CEphoto, Uwe Aranas', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0', 'CEphoto, Uwe Aranas / Wikimedia Commons (CC BY-SA 3.0; resized & converted to WebP)', '00eaecf2adeb9f0f1c41a6212e3799c142625be5895c0c36910efdff3459186e', 1200, 665, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'my-khe' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/da-nang/my-khe.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/da-nang/ban-dao-son-tra.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Son-Tra-Peninsula_Da-Nang_Vietnam_Linh-Ung-Pagoda-01.jpg' WHERE slug = 'ban-dao-son-tra';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/da-nang/ban-dao-son-tra.webp', 'https://commons.wikimedia.org/wiki/File:Son-Tra-Peninsula_Da-Nang_Vietnam_Linh-Ung-Pagoda-01.jpg', 'CEphoto, Uwe Aranas', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0', 'CEphoto, Uwe Aranas / Wikimedia Commons (CC BY-SA 3.0; resized & converted to WebP)', '81bba1f1c826721c57a526c81e009b279c090abe53b41b637be284c1e9300764', 1072, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'ban-dao-son-tra' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/da-nang/ban-dao-son-tra.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/da-nang/ngu-hanh-son.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Marble_Mountains_View_3.JPG' WHERE slug = 'ngu-hanh-son';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/da-nang/ngu-hanh-son.webp', 'https://commons.wikimedia.org/wiki/File:Marble_Mountains_View_3.JPG', 'Dragfyre', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0', 'Dragfyre / Wikimedia Commons (CC BY-SA 3.0; resized & converted to WebP)', 'c99ff6972254e7e4f972f46ae6d32cb2e30a46e5d06b3a315d6ebb6b395f469e', 1067, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'ngu-hanh-son' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/da-nang/ngu-hanh-son.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/da-nang/cho-con-da-nang.webp', source_url = 'https://commons.wikimedia.org/wiki/File:My_Quang_Da_Nang.JPG' WHERE slug = 'cho-con-da-nang';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/da-nang/cho-con-da-nang.webp', 'https://commons.wikimedia.org/wiki/File:My_Quang_Da_Nang.JPG', 'Dragfyre', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0', 'Dragfyre / Wikimedia Commons (CC BY-SA 3.0; resized & converted to WebP)', 'a96a52eef4cbdd71aa24399ca837c0b2dfb50546935f2d6c23f6916a89367f76', 1067, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'cho-con-da-nang' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/da-nang/cho-con-da-nang.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/hoi-an/hoi-an.webp', source_url = 'https://commons.wikimedia.org/wiki/File:H%E1%BB%99i_An,_Ancient_Town,_2020-01_CN-06.jpg' WHERE slug = 'hoi-an';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/hoi-an/hoi-an.webp', 'https://commons.wikimedia.org/wiki/File:H%E1%BB%99i_An,_Ancient_Town,_2020-01_CN-06.jpg', 'Steffen Schmitz ( more photos )', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'Steffen Schmitz ( more photos ) / Wikimedia Commons (CC BY-SA 4.0; resized & converted to WebP)', '67586bb7a21302486a5e97a51c6858fae252b2a662da291f1c00582b2bee3ebd', 1200, 772, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'hoi-an' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/hoi-an/hoi-an.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/hoi-an/rung-dua-bay-mau.webp', source_url = 'https://commons.wikimedia.org/wiki/File:S%C3%B4ng_Thu_B%E1%BB%93n.jpg' WHERE slug = 'rung-dua-bay-mau';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/hoi-an/rung-dua-bay-mau.webp', 'https://commons.wikimedia.org/wiki/File:S%C3%B4ng_Thu_B%E1%BB%93n.jpg', 'Prenn', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0', 'Prenn / Wikimedia Commons (CC BY-SA 3.0; resized & converted to WebP)', '8cc4a633118dfe2b49403f26555bf6b94c95beac14e0deaf5916027ecb9ee196', 1067, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'rung-dua-bay-mau' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/hoi-an/rung-dua-bay-mau.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/hoi-an/bien-an-bang.webp', source_url = 'https://commons.wikimedia.org/wiki/File:An_Bang_Beach_(46404328641).jpg' WHERE slug = 'bien-an-bang';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/hoi-an/bien-an-bang.webp', 'https://commons.wikimedia.org/wiki/File:An_Bang_Beach_(46404328641).jpg', 'Isabell Schulz', 'CC BY-SA 2.0', 'https://creativecommons.org/licenses/by-sa/2.0', 'Isabell Schulz / Wikimedia Commons (CC BY-SA 2.0; resized & converted to WebP)', 'dff963947a1ea7550c92e639a095387dc9c6de7401c1a17403ae8fd8bb912866', 1200, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'bien-an-bang' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/hoi-an/bien-an-bang.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/nha-trang/thap-ba-ponagar.webp', source_url = 'https://commons.wikimedia.org/wiki/File:B%C3%ACnh_%C4%91%C3%A0i_%E1%BB%9F_th%C3%A1p_Ponagar,_Nha_Trang.JPG' WHERE slug = 'thap-ba-ponagar';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/nha-trang/thap-ba-ponagar.webp', 'https://commons.wikimedia.org/wiki/File:B%C3%ACnh_%C4%91%C3%A0i_%E1%BB%9F_th%C3%A1p_Ponagar,_Nha_Trang.JPG', 'Dongson*vmvn at Vietnamese Wikipedia', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0', 'Dongson*vmvn at Vietnamese Wikipedia / Wikimedia Commons (CC BY-SA 3.0; resized & converted to WebP)', 'd75486a2e0a6659b3525fb28b0c3aadda40252a3db0583f64bb9e99cad795bda', 1067, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'thap-ba-ponagar' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/nha-trang/thap-ba-ponagar.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/nha-trang/vien-hai-duong-hoc.webp', source_url = 'https://commons.wikimedia.org/wiki/File:H%E1%BA%A3i_d%C6%B0%C6%A1ng_h%E1%BB%8Dc_Nha_Trang.jpg' WHERE slug = 'vien-hai-duong-hoc';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/nha-trang/vien-hai-duong-hoc.webp', 'https://commons.wikimedia.org/wiki/File:H%E1%BA%A3i_d%C6%B0%C6%A1ng_h%E1%BB%8Dc_Nha_Trang.jpg', 'Bùi Thụy Đào Nguyên', 'Public domain', 'https://commons.wikimedia.org/wiki/Commons:Licensing', 'Bùi Thụy Đào Nguyên / Wikimedia Commons (Public domain; resized & converted to WebP)', 'b1f9d01320c37151c54f22cd02d51ce49675e34384b7e07ab293c6eeb6852897', 1067, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'vien-hai-duong-hoc' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/nha-trang/vien-hai-duong-hoc.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/nha-trang/bien-tran-phu-nha-trang.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Nha_Trang_from_under_canopy.jpg' WHERE slug = 'bien-tran-phu-nha-trang';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/nha-trang/bien-tran-phu-nha-trang.webp', 'https://commons.wikimedia.org/wiki/File:Nha_Trang_from_under_canopy.jpg', 'Kevin King', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0', 'Kevin King / Wikimedia Commons (CC BY 2.0; resized & converted to WebP)', '3a05b97bbc43a90bf83550d1c64a5077210a91a44c60f71a0782336668312369', 1067, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'bien-tran-phu-nha-trang' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/nha-trang/bien-tran-phu-nha-trang.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/phu-quoc/bai-sao-phu-quoc.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Star_Beach_(B%C3%A3i_Sao).jpg' WHERE slug = 'bai-sao-phu-quoc';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/phu-quoc/bai-sao-phu-quoc.webp', 'https://commons.wikimedia.org/wiki/File:Star_Beach_(B%C3%A3i_Sao).jpg', 'Vnecofriendly', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'Vnecofriendly / Wikimedia Commons (CC BY-SA 4.0; resized & converted to WebP)', '621f4eb63dc1a06cb49a628d9e3ac0dacac0a3842a7a4359b1a07fddcd39d0a4', 1200, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'bai-sao-phu-quoc' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/phu-quoc/bai-sao-phu-quoc.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/phu-quoc/lang-chai-ham-ninh.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Beach_near_Ham_Ninh_Phu_Quoc.JPG' WHERE slug = 'lang-chai-ham-ninh';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/phu-quoc/lang-chai-ham-ninh.webp', 'https://commons.wikimedia.org/wiki/File:Beach_near_Ham_Ninh_Phu_Quoc.JPG', 'Tonbi ko', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'Tonbi ko / Wikimedia Commons (CC BY-SA 4.0; resized & converted to WebP)', '183515c276c3e17009ab634608f763c0da4d5a2acb3f19c90bb727c7ecce5af4', 1174, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'lang-chai-ham-ninh' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/phu-quoc/lang-chai-ham-ninh.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/phu-quoc/cho-dem-phu-quoc.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Dinh_Cau_Night_Market_-_panoramio.jpg' WHERE slug = 'cho-dem-phu-quoc';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/phu-quoc/cho-dem-phu-quoc.webp', 'https://commons.wikimedia.org/wiki/File:Dinh_Cau_Night_Market_-_panoramio.jpg', 'Fox Travels', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0', 'Fox Travels / Wikimedia Commons (CC BY-SA 3.0; resized & converted to WebP)', 'c059d095957e894ff158684568c557b162675e35be1c5547f7a9e2be2824c18e', 1200, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'cho-dem-phu-quoc' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/phu-quoc/cho-dem-phu-quoc.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/phu-quoc/sunset-sanato-phu-quoc.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Phu_quoc_embouchure_de_la_riviere_duong_dong.jpg' WHERE slug = 'sunset-sanato-phu-quoc';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/phu-quoc/sunset-sanato-phu-quoc.webp', 'https://commons.wikimedia.org/wiki/File:Phu_quoc_embouchure_de_la_riviere_duong_dong.jpg', 'ntt', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0', 'ntt / Wikimedia Commons (CC BY-SA 3.0; resized & converted to WebP)', '5eb58aeaf72edec4180f3998e4476db74cf932de900ddbe2608cd46f2140bd9c', 1200, 797, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'sunset-sanato-phu-quoc' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/phu-quoc/sunset-sanato-phu-quoc.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/sa-pa/ban-cat-cat-sapa.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Village_between_Sa_Pa_and_T%E1%BA%A3_Ph%C3%ACn.jpg' WHERE slug = 'ban-cat-cat-sapa';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/sa-pa/ban-cat-cat-sapa.webp', 'https://commons.wikimedia.org/wiki/File:Village_between_Sa_Pa_and_T%E1%BA%A3_Ph%C3%ACn.jpg', 'Christophe95', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'Christophe95 / Wikimedia Commons (CC BY-SA 4.0; resized & converted to WebP)', '3558618cdce814fc7cd5b99665b2a0d45b5c131930188fa635063b6da9000e68', 1067, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'ban-cat-cat-sapa' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/sa-pa/ban-cat-cat-sapa.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/sa-pa/thung-lung-muong-hoa.webp', source_url = 'https://commons.wikimedia.org/wiki/File:M%C6%B0%E1%BB%9Dng_Hoa_Valley_01.jpg' WHERE slug = 'thung-lung-muong-hoa';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/sa-pa/thung-lung-muong-hoa.webp', 'https://commons.wikimedia.org/wiki/File:M%C6%B0%E1%BB%9Dng_Hoa_Valley_01.jpg', 'Christophe95', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'Christophe95 / Wikimedia Commons (CC BY-SA 4.0; resized & converted to WebP)', '419da2563eb76462815e991e0aecb39fc67f9ce7297c8aaff3660f7ec300ce4f', 1067, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'thung-lung-muong-hoa' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/sa-pa/thung-lung-muong-hoa.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/sa-pa/dinh-fansipan.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Fansipan_Cable_Car_peak_station.jpg' WHERE slug = 'dinh-fansipan';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/sa-pa/dinh-fansipan.webp', 'https://commons.wikimedia.org/wiki/File:Fansipan_Cable_Car_peak_station.jpg', 'Christophe95', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'Christophe95 / Wikimedia Commons (CC BY-SA 4.0; resized & converted to WebP)', '448046f8eed66b0ea7c5e0d3151d94b4729256319d1bcfc5a56ac58701713ceb', 1067, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'dinh-fansipan' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/sa-pa/dinh-fansipan.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/ha-giang/ha-giang.webp', source_url = 'https://commons.wikimedia.org/wiki/File:TuSan_Canyon.jpg' WHERE slug = 'ha-giang';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/ha-giang/ha-giang.webp', 'https://commons.wikimedia.org/wiki/File:TuSan_Canyon.jpg', 'NKSTTSSHNVN', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'NKSTTSSHNVN / Wikimedia Commons (CC BY-SA 4.0; resized & converted to WebP)', 'f364c8853ed3893ddec9b64d50a2c300c5b362e1aaa8b922b6ce41076d38984f', 1200, 675, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'ha-giang' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/ha-giang/ha-giang.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/ha-giang/song-nho-que-hem-tu-san.webp', source_url = 'https://commons.wikimedia.org/wiki/File:S%C3%B4ng_Nho_Qu%E1%BA%BF.jpg' WHERE slug = 'song-nho-que-hem-tu-san';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/ha-giang/song-nho-que-hem-tu-san.webp', 'https://commons.wikimedia.org/wiki/File:S%C3%B4ng_Nho_Qu%E1%BA%BF.jpg', 'Khoitran1957', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'Khoitran1957 / Wikimedia Commons (CC BY-SA 4.0; resized & converted to WebP)', '265085b8c2f3e558e7447ec4a89e98015ae5fbb9de38834dc68aefdacf0a4f82', 1200, 675, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'song-nho-que-hem-tu-san' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/ha-giang/song-nho-que-hem-tu-san.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/ha-giang/ban-lo-lo-chai.webp', source_url = 'https://commons.wikimedia.org/wiki/File:L%C3%B4_L%C3%B4_Ch%E1%BA%A3i_2022_-_NKS.jpg' WHERE slug = 'ban-lo-lo-chai';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/ha-giang/ban-lo-lo-chai.webp', 'https://commons.wikimedia.org/wiki/File:L%C3%B4_L%C3%B4_Ch%E1%BA%A3i_2022_-_NKS.jpg', 'NKSTTSSHNVN', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'NKSTTSSHNVN / Wikimedia Commons (CC BY-SA 4.0; resized & converted to WebP)', 'cab76ce26baeacca076da727469be9bdd54c6833b742d36f48a4f1fa128a77e3', 1200, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'ban-lo-lo-chai' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/ha-giang/ban-lo-lo-chai.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/hue/dai-noi-hue.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Hu%E1%BA%BF_(2024)_-_Meridian_Gate_-_Ng%E1%BB%8D_M%C3%B4n_(Ho%C3%A0ng_th%C3%A0nh_Hu%E1%BA%BF)_-_img_02.jpg' WHERE slug = 'dai-noi-hue';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/hue/dai-noi-hue.webp', 'https://commons.wikimedia.org/wiki/File:Hu%E1%BA%BF_(2024)_-_Meridian_Gate_-_Ng%E1%BB%8D_M%C3%B4n_(Ho%C3%A0ng_th%C3%A0nh_Hu%E1%BA%BF)_-_img_02.jpg', 'Chainwit.', 'CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0', 'Chainwit. / Wikimedia Commons (CC BY 4.0; resized & converted to WebP)', '1f8dd870c32109c267d731b2c4b7db772e20e54984b119b0ea7aaf68716a81a1', 1067, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'dai-noi-hue' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/hue/dai-noi-hue.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/hue/chua-thien-mu-song-huong.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Hue_Vietnam_Thien-Mu-Temple-and-Pagoda-01.jpg' WHERE slug = 'chua-thien-mu-song-huong';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/hue/chua-thien-mu-song-huong.webp', 'https://commons.wikimedia.org/wiki/File:Hue_Vietnam_Thien-Mu-Temple-and-Pagoda-01.jpg', 'CEphoto, Uwe Aranas', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0', 'CEphoto, Uwe Aranas / Wikimedia Commons (CC BY-SA 3.0; resized & converted to WebP)', '3724e13ce9626f57b1e8a13605d4938d98fad56da91f33eb64c2e63cf988a201', 1200, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'chua-thien-mu-song-huong' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/hue/chua-thien-mu-song-huong.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/hue/lang-tu-duc-hue.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Tomb_of_Tu_Duc_3.jpg' WHERE slug = 'lang-tu-duc-hue';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/hue/lang-tu-duc-hue.webp', 'https://commons.wikimedia.org/wiki/File:Tomb_of_Tu_Duc_3.jpg', 'Janet', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0', 'Janet / Wikimedia Commons (CC BY 2.0; resized & converted to WebP)', 'c6dab2772a7db1febadc668f183d6815960e36fb391b66169fa42c5582c6043c', 1067, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'lang-tu-duc-hue' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/hue/lang-tu-duc-hue.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/hue/am-thuc-cho-dong-ba.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Dong_Ba_market,_Th%C3%A0nh_ph%E1%BB%91_Hu%E1%BA%BF,_Vietnam_(Unsplash).jpg' WHERE slug = 'am-thuc-cho-dong-ba';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/hue/am-thuc-cho-dong-ba.webp', 'https://commons.wikimedia.org/wiki/File:Dong_Ba_market,_Th%C3%A0nh_ph%E1%BB%91_Hu%E1%BA%BF,_Vietnam_(Unsplash).jpg', 'Alice Young youngalicesalvatore', 'CC0', 'http://creativecommons.org/publicdomain/zero/1.0/deed.en', 'Alice Young youngalicesalvatore / Wikimedia Commons (CC0; resized & converted to WebP)', '705fd83776e43afee6f46abea35a13ba0408d8151d9de370cbb7e84892408430', 1200, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'am-thuc-cho-dong-ba' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/hue/am-thuc-cho-dong-ba.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/ha-long/vinh-ha-long.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Halong_Bay_in_Vietnam.jpg' WHERE slug = 'vinh-ha-long';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/ha-long/vinh-ha-long.webp', 'https://commons.wikimedia.org/wiki/File:Halong_Bay_in_Vietnam.jpg', 'Thomas Hirsch / User:Ravn', 'CC BY-SA 3.0', 'http://creativecommons.org/licenses/by-sa/3.0/', 'Thomas Hirsch / User:Ravn / Wikimedia Commons (CC BY-SA 3.0; resized & converted to WebP)', 'caccc1ac4f824e3961f9e3fa3770a0719c0158a7d7e05dae530ff06919ee396d', 1067, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'vinh-ha-long' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/ha-long/vinh-ha-long.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/ha-long/bao-tang-quang-ninh.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Quang_Ninh_Museum_facade_2.jpg' WHERE slug = 'bao-tang-quang-ninh';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/ha-long/bao-tang-quang-ninh.webp', 'https://commons.wikimedia.org/wiki/File:Quang_Ninh_Museum_facade_2.jpg', 'Hoangkid', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0', 'Hoangkid / Wikimedia Commons (CC BY-SA 4.0; resized & converted to WebP)', 'df8b7f8be7f3c6cddd06fd9164ff2ea2ff5ffaf9fa62a16d98ec8b2bd1924265', 1067, 800, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'bao-tang-quang-ninh' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/ha-long/bao-tang-quang-ninh.webp');

UPDATE destinations SET cover_image_url = '/images/destinations/ha-long/bai-chay-ha-long.webp', source_url = 'https://commons.wikimedia.org/wiki/File:Bai_Chai_Bridge,_Ha_Long_Bay.jpg' WHERE slug = 'bai-chay-ha-long';
INSERT INTO destination_images (destination_id, image_url, source_url, author, license, license_url, attribution, image_hash, width, height, is_cover, verification_status)
SELECT d.id, '/images/destinations/ha-long/bai-chay-ha-long.webp', 'https://commons.wikimedia.org/wiki/File:Bai_Chai_Bridge,_Ha_Long_Bay.jpg', 'David McKelvey from Brisbane, Australia', 'CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0', 'David McKelvey from Brisbane, Australia / Wikimedia Commons (CC BY 2.0; resized & converted to WebP)', '83c6a4f6041f2fea58c316240999a603dc235a4a005344b8a646a0ddf4a98c07', 1200, 675, TRUE, 'IMPORTED_CANDIDATE'
FROM destinations d WHERE d.slug = 'bai-chay-ha-long' AND NOT EXISTS (SELECT 1 FROM destination_images di WHERE di.destination_id = d.id AND di.image_url = '/images/destinations/ha-long/bai-chay-ha-long.webp');
