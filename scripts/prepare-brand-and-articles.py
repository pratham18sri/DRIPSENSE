import os
import json
import shutil
import cv2
import numpy as np
from PIL import Image
from collections import deque
from scipy.ndimage import distance_transform_edt

STAGING = r'D:/CLOTH_STORE/storage/import_staging_2026_12'
OUT_BRAND = r'D:/CLOTH_STORE/storage/uploads/brand'
PUBLIC_LOGO = r'D:/CLOTH_STORE/client/public/logo'
PUBLIC_DIR = r'D:/CLOTH_STORE/client/public'
OUT_ARTICLES = r'D:/CLOTH_STORE/storage/uploads/articles'
SCRATCH = r'C:/Users/user/.gemini/antigravity/brain/e94d2b90-965a-4450-8371-c980e18bbe74/scratch'

os.makedirs(OUT_BRAND, exist_ok=True)
os.makedirs(PUBLIC_LOGO, exist_ok=True)
os.makedirs(OUT_ARTICLES, exist_ok=True)
os.makedirs(SCRATCH, exist_ok=True)


def remove_exterior_bg_logo(img_path, bg_threshold=56, clear_lower_counters=False):
    """
    Removes exterior background cleanly with zero light halo on dark backgrounds
    while preserving internal DS monogram contrast.
    """
    im = Image.open(img_path).convert('RGB')
    arr = np.array(im, dtype=np.float32)
    h, w, _ = arr.shape

    bg_color = np.median(arr[:12, :12].reshape(-1, 3), axis=0)
    dist = np.linalg.norm(arr - bg_color, axis=2)
    is_bg_cand = dist < bg_threshold

    visited = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        if is_bg_cand[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if is_bg_cand[h - 1, x] and not visited[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if is_bg_cand[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if is_bg_cand[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_bg_cand[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    br_y, br_x = int(h * 0.88), int(w * 0.88)
    visited[br_y:, br_x:] = visited[br_y:, br_x:] | (dist[br_y:, br_x:] < 75)

    if clear_lower_counters:
        lower_y = int(h * 0.69)
        visited[lower_y:, :] = visited[lower_y:, :] | (dist[lower_y:, :] < 62)

    fg_raw = (~visited).astype(np.uint8)
    dist_from_bg = cv2.distanceTransform(fg_raw, cv2.DIST_L2, 5)

    # Only treat pixels within 2.5px of the exterior flood-filled boundary as anti-aliased edge!
    # Interior monogram strokes (cream/white inside the star) have dist_from_bg > 2.5 and stay 100% intact.
    solid_fg = (~visited) & (dist_from_bg > 2.5)

    alpha = np.where(visited, 0.0, 255.0).astype(np.float32)
    edge_band = (~visited) & (~solid_fg)
    a_geom = np.clip((dist_from_bg[edge_band] - 0.5) / 2.0, 0.0, 1.0)
    a_col = np.clip((dist[edge_band] - 35.0) / 70.0, 0.0, 1.0)
    alpha[edge_band] = np.minimum(a_geom, np.maximum(a_col, a_geom * 0.7)) * 255.0

    # Replace RGB in edge_band from nearest solid_fg pixel so ZERO cream/white halo exists
    out_rgb = arr.copy()
    if np.any(solid_fg):
        _, indices = distance_transform_edt(~solid_fg, return_indices=True)
        mask_to_fill = (alpha > 0) & (~solid_fg)
        out_rgb[mask_to_fill] = arr[indices[0][mask_to_fill], indices[1][mask_to_fill]]

    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgba[:, :, :3] = np.clip(out_rgb, 0, 255).astype(np.uint8)
    rgba[:, :, 3] = np.clip(alpha, 0, 255).astype(np.uint8)

    ys, xs = np.where(rgba[:, :, 3] > 12)
    pad = 12
    y0, y1 = max(0, ys.min() - pad), min(h, ys.max() + pad + 1)
    x0, x1 = max(0, xs.min() - pad), min(w, xs.max() + pad + 1)
    return Image.fromarray(rgba[y0:y1, x0:x1])


def prepare_logos():
    logo_dir = os.path.join(STAGING, 'F_10.02.04_PM_LOGOS')
    specs = [
        ('WhatsApp Image 2026-12-26 at 9.42.52 PM (1).jpeg', 'drip-sense-logo', 56, True),
        ('WhatsApp Image 2026-12-26 at 9.42.52 PM.jpeg', 'drip-sense-symbol-maroon', 52, False),
        ('WhatsApp Image 2026-12-26 at 9.42.51 PM.jpeg', 'drip-sense-symbol-black', 58, False),
    ]
    rendered = {}
    for src_name, out_base, thresh, clear_lower in specs:
        src_path = os.path.join(logo_dir, src_name)
        shutil.copy2(src_path, os.path.join(OUT_BRAND, f'{out_base}-original.jpg'))
        im_rgba = remove_exterior_bg_logo(src_path, bg_threshold=thresh, clear_lower_counters=clear_lower)
        for folder in (OUT_BRAND, PUBLIC_LOGO):
            im_rgba.save(os.path.join(folder, f'{out_base}.png'), 'PNG', optimize=True)
            im_rgba.save(os.path.join(folder, f'{out_base}.webp'), 'WEBP', quality=95, lossless=True)
        rendered[out_base] = im_rgba
        print(f'Logo {out_base}: {im_rgba.size}')

    sym_m = rendered['drip-sense-symbol-maroon']
    for folder in (OUT_BRAND, PUBLIC_LOGO):
        sym_m.save(os.path.join(folder, 'drip-sense-trimmed.png'), 'PNG', optimize=True)
        sym_m.save(os.path.join(folder, 'drip-sense-nav-badge.png'), 'PNG', optimize=True)

    for size, fname in [(192, 'favicon.png'), (32, 'favicon-32x32.png')]:
        sq = Image.new('RGBA', (max(sym_m.size), max(sym_m.size)), (0, 0, 0, 0))
        sq.paste(sym_m, ((sq.width - sym_m.width) // 2, (sq.height - sym_m.height) // 2), sym_m)
        sq.resize((size, size), Image.Resampling.LANCZOS).save(os.path.join(PUBLIC_DIR, fname), 'PNG')

    sheet = Image.new('RGBA', (1200, 620), (16, 16, 16, 255))
    bgs = [(16, 16, 16, 255), (36, 36, 36, 255), (240, 239, 218, 255)]
    for col_idx, bg in enumerate(bgs):
        tile = Image.new('RGBA', (400, 620), bg)
        sheet.paste(tile, (col_idx * 400, 0))
        for row_idx, key in enumerate(['drip-sense-logo', 'drip-sense-symbol-maroon', 'drip-sense-symbol-black']):
            lg = rendered[key].copy()
            lg.thumbnail((170, 170), Image.Resampling.LANCZOS)
            px = col_idx * 400 + (400 - lg.width) // 2
            py = 25 + row_idx * 195 + (170 - lg.height) // 2
            sheet.paste(lg, (px, py), lg)
    sheet.save(os.path.join(SCRATCH, 'logo_transparency_check.png'))


def pad_to_4_5(im_rgb, bg_color=None, target_w=1000, target_h=1250, inner_pad_ratio=0.02):
    """Fits full image inside a 4:5 frame without cropping any sleeve/hem/artwork."""
    if bg_color is None:
        arr = np.array(im_rgb)
        samples = np.vstack([arr[:10, :10].reshape(-1, 3), arr[:10, -10:].reshape(-1, 3)])
        bg_color = tuple(int(c) for c in np.median(samples, axis=0))
    canvas = Image.new('RGB', (target_w, target_h), bg_color)
    max_w = int(target_w * (1 - 2 * inner_pad_ratio))
    max_h = int(target_h * (1 - 2 * inner_pad_ratio))
    im_copy = im_rgb.copy()
    im_copy.thumbnail((max_w, max_h), Image.Resampling.LANCZOS)
    ox = (target_w - im_copy.width) // 2
    oy = (target_h - im_copy.height) // 2
    canvas.paste(im_copy, (ox, oy))
    return canvas


def save_responsive_4_5(im_rgb, out_dir, base_name, bg_color=None, inner_pad_ratio=0.02):
    full = pad_to_4_5(im_rgb, bg_color=bg_color, target_w=1000, target_h=1250, inner_pad_ratio=inner_pad_ratio)
    thumb = full.resize((600, 750), Image.Resampling.LANCZOS)
    full_path = os.path.join(out_dir, f'{base_name}.webp')
    thumb_path = os.path.join(out_dir, f'{base_name}_600.webp')
    full.save(full_path, 'WEBP', quality=90)
    thumb.save(thumb_path, 'WEBP', quality=86)
    return full_path


def extract_studio_cutout_a(img_path, out_png_path):
    """
    Surgical cutout for Group A studio flat-lay (1024x1024):
    Fits a smooth 2D polynomial background to the outer studio border, then combines
    residual brightness + high-frequency stonewash texture + Sobel edge energy so
    ALL dark sleeves stay 100% intact.
    """
    bgr = cv2.imread(img_path)
    h, w = bgr.shape[:2]
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32)
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY).astype(np.float32)

    # Fit 2D quadratic surface BG(x,y) on outer 70px border (all pure background)
    yy, xx = np.mgrid[0:h, 0:w]
    yn = yy / float(h)
    xn = xx / float(w)
    border_mask = (yy < 70) | (yy > h - 70) | (xx < 70) | (xx > w - 70)
    # Exclude bottom-right corner sparkle from fit
    border_mask[int(h * 0.85):, int(w * 0.85):] = False

    X_b = np.column_stack([
        np.ones(border_mask.sum()),
        xn[border_mask], yn[border_mask],
        xn[border_mask]**2, yn[border_mask]**2, xn[border_mask] * yn[border_mask]
    ])
    coeffs, _, _, _ = np.linalg.lstsq(X_b, gray[border_mask], rcond=None)
    bg_fit = (
        coeffs[0] + coeffs[1]*xn + coeffs[2]*yn +
        coeffs[3]*(xn**2) + coeffs[4]*(yn**2) + coeffs[5]*(xn*yn)
    )

    # Color saturation & residual & texture
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV).astype(np.float32)
    sat = hsv[:, :, 1]
    res = np.abs(gray - bg_fit)
    # Local texture (std dev in 5x5)
    blur = cv2.GaussianBlur(gray, (5, 5), 0)
    blur2 = cv2.GaussianBlur(gray**2, (5, 5), 0)
    local_std = np.sqrt(np.maximum(0.0, blur2 - blur**2))

    # Foreground score: shirt has acid-wash contrast, texture, or red star saturation
    is_fg = ((res > 11.5) | (local_std > 4.2) | (sat > 24))
    # Clear outer margin and sparkle
    is_fg[:95, :] = False
    is_fg[-80:, :] = False
    is_fg[:, :85] = False
    is_fg[:, -85:] = False
    is_fg[int(h * 0.84):, int(w * 0.84):] = False

    # Morphological close to fill uniform dark patches inside sleeves/torso, then open small specks
    fg_u8 = (is_fg.astype(np.uint8) * 255)
    fg_u8 = cv2.morphologyEx(fg_u8, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17)))
    fg_u8 = cv2.morphologyEx(fg_u8, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))

    # Keep largest connected component and fill any internal holes
    num_l, labels, stats, _ = cv2.connectedComponentsWithStats(fg_u8, connectivity=8)
    clean = np.zeros_like(fg_u8)
    if num_l > 1:
        main_lbl = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        clean[labels == main_lbl] = 255

    # Fill internal holes via flood fill from border on inverted mask
    inv = 255 - clean
    ff = inv.copy()
    mask_ff = np.zeros((h + 2, w + 2), np.uint8)
    cv2.floodFill(ff, mask_ff, (0, 0), 128)
    clean[ff == 255] = 255

    alpha = cv2.GaussianBlur(clean.astype(np.float32), (3, 3), 0.7)
    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgba[:, :, :3] = rgb.astype(np.uint8)
    rgba[:, :, 3] = np.clip(alpha, 0, 255).astype(np.uint8)

    ys, xs = np.where(rgba[:, :, 3] > 10)
    pad = 16
    im_out = Image.fromarray(rgba[max(0, ys.min()-pad):min(h, ys.max()+pad+1), max(0, xs.min()-pad):min(w, xs.max()+pad+1)])
    im_out.save(out_png_path, 'PNG', optimize=True)
    return im_out


def extract_studio_cutout_b(img_path, out_png_path):
    """
    Surgical cutout for Group B hanger shot (1200x1600):
    Studio wall has smooth vertical gradient & a soft shadow behind the right shoulder,
    while the tee has intense stonewash texture and the hanger is warm orange wood + silver hook.
    """
    bgr = cv2.imread(img_path)
    h, w = bgr.shape[:2]
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32)
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY).astype(np.float32)
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV).astype(np.float32)
    sat = hsv[:, :, 1]

    # Estimate studio background horizontally per row from left 40px and right 40px strips
    # (studio backdrop is horizontally uniform except slight vignette, shadows are slightly darker)
    left_med = np.median(gray[:, :35], axis=1, keepdims=True)
    right_med = np.median(gray[:, -35:], axis=1, keepdims=True)
    x_t = np.linspace(0, 1, w)[None, :]
    bg_row = left_med * (1 - x_t) + right_med * x_t

    # Texture (local std in 7x7) - studio shadow is ultra-smooth (std < 3), tee has strong wash texture!
    blur = cv2.GaussianBlur(gray, (7, 7), 0)
    blur2 = cv2.GaussianBlur(gray**2, (7, 7), 0)
    local_std = np.sqrt(np.maximum(0.0, blur2 - blur**2))

    # Color channel neutral check (studio wall & shadow are R≈G≈B, wood hanger & red star have chroma)
    chroma = np.max(rgb, axis=2) - np.min(rgb, axis=2)
    res = np.abs(gray - bg_row)

    # Foreground = textured garment OR colored wood/star OR bright silver hook / bright garment seam
    is_fg = (local_std > 4.6) | (chroma > 14) | (res > 28) | ((gray > 105) & (res > 14))
    # Clear extreme margins and corner sparkle
    is_fg[:130, :] = False
    is_fg[-120:, :] = False
    is_fg[:, :50] = False
    is_fg[:, -50:] = False
    is_fg[int(h * 0.88):, int(w * 0.88):] = False

    fg_u8 = (is_fg.astype(np.uint8) * 255)
    fg_u8 = cv2.morphologyEx(fg_u8, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    fg_u8 = cv2.morphologyEx(fg_u8, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))

    # Retain main garment+hanger component AND silver hook component at top center
    num_l, labels, stats, _ = cv2.connectedComponentsWithStats(fg_u8, connectivity=8)
    clean = np.zeros_like(fg_u8)
    if num_l > 1:
        main_lbl = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        clean[labels == main_lbl] = 255
        for lbl in range(1, num_l):
            if lbl == main_lbl:
                continue
            x0, y0, cw, ch, area = stats[lbl]
            if y0 >= 130 and y0 + ch <= 430 and x0 >= 480 and x0 + cw <= 720 and area > 60:
                clean[labels == lbl] = 255

    # Fill holes inside shirt torso (keep the small neck opening under wooden hanger transparent!)
    # Check holes only below y=370
    inv = 255 - clean
    ff = inv.copy()
    mask_ff = np.zeros((h + 2, w + 2), np.uint8)
    cv2.floodFill(ff, mask_ff, (0, 0), 128)
    ff[:375, :] = 128  # preserve neck gap under hanger
    clean[ff == 255] = 255

    alpha = cv2.GaussianBlur(clean.astype(np.float32), (3, 3), 0.7)
    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgba[:, :, :3] = rgb.astype(np.uint8)
    rgba[:, :, 3] = np.clip(alpha, 0, 255).astype(np.uint8)

    ys, xs = np.where(rgba[:, :, 3] > 10)
    pad = 16
    im_out = Image.fromarray(rgba[max(0, ys.min()-pad):min(h, ys.max()+pad+1), max(0, xs.min()-pad):min(w, xs.max()+pad+1)])
    im_out.save(out_png_path, 'PNG', optimize=True)
    return im_out


def crop_composite_halves(img_path, out_dir, color_slug, split_x=598, y_top=400, y_bot=1160):
    """
    Creates clean native 4:5 front and back display crops from composite jersey images
    using the native concrete studio background (no ugly solid mat) while also preserving
    the full original composite intact.
    """
    im = Image.open(img_path).convert('RGB')
    w, h = im.size  # 1200 x 1599

    # Keep full original composite cleanly fitted in 4:5 (watermark preserved)
    save_responsive_4_5(im, out_dir, f'{color_slug}-composite', inner_pad_ratio=0.0)

    # Native 4:5 crop for left half (FRONT): width = split_x, target_h = round(width * 1.25)
    fw = split_x
    fh = int(round(fw * 1.25))
    cy = (y_top + y_bot) // 2
    fy0 = max(0, cy - fh // 2)
    fy1 = min(h, fy0 + fh)
    front_crop = im.crop((0, fy0, fw, fy1))

    # Native 4:5 crop for right half (BACK): x from split_x to w
    bw = w - split_x
    bh = int(round(bw * 1.25))
    by0 = max(0, cy - bh // 2)
    by1 = min(h, by0 + bh)
    back_crop = im.crop((split_x, by0, w, by1))

    # Save exact 4:5 1000x1250 and 600x750
    for suffix, crop_im in [('front', front_crop), ('back', back_crop)]:
        full = crop_im.resize((1000, 1250), Image.Resampling.LANCZOS)
        thumb = crop_im.resize((600, 750), Image.Resampling.LANCZOS)
        full.save(os.path.join(out_dir, f'{color_slug}-{suffix}.webp'), 'WEBP', quality=90)
        thumb.save(os.path.join(out_dir, f'{color_slug}-{suffix}_600.webp'), 'WEBP', quality=86)


def prepare_all_articles():
    manifest = {
        'generatedAt': '2026-12-26',
        'brandLogos': {
            'fullLogo': '/logo/drip-sense-logo.png',
            'fullLogoWebp': '/logo/drip-sense-logo.webp',
            'symbolMaroon': '/logo/drip-sense-symbol-maroon.png',
            'symbolBlack': '/logo/drip-sense-symbol-black.png',
            'favicon': '/favicon.png',
        },
        'articles': [],
    }

    def setup_article_dirs(slug):
        adir = os.path.join(OUT_ARTICLES, slug)
        odir = os.path.join(OUT_ARTICLES, 'originals', slug)
        os.makedirs(adir, exist_ok=True)
        os.makedirs(odir, exist_ok=True)
        return adir, odir

    # A. 10.01.20 PM
    slug_a = 'ds-spine-star-panelled-tee'
    adir_a, odir_a = setup_article_dirs(slug_a)
    src_a = os.path.join(STAGING, 'A_10.01.20_PM')
    files_a = {
        'front-studio': 'WhatsApp Image 2026-12-26 at 9.28.44 PM.jpeg',
        'back-studio': 'WhatsApp Image 2026-12-26 at 9.28.44 PM (1).jpeg',
        'front-model': 'WhatsApp Image 2026-12-26 at 9.28.44 PM (2).jpeg',
        'back-model': 'WhatsApp Image 2026-12-26 at 9.28.45 PM.jpeg',
    }
    for key, fn in files_a.items():
        sp = os.path.join(src_a, fn)
        shutil.copy2(sp, os.path.join(odir_a, fn))
        save_responsive_4_5(Image.open(sp).convert('RGB'), adir_a, key, inner_pad_ratio=0.0)
    cut_a = extract_studio_cutout_a(os.path.join(src_a, files_a['front-studio']), os.path.join(adir_a, 'wardrobe-cutout.png'))
    manifest['articles'].append({
        'group': 'A',
        'archive': 'WhatsApp Unknown 2026-12-26 at 10.01.20 PM.zip',
        'slug': slug_a,
        'title': 'DRIP SENSE ACID-WASH SPINE STAR TEE',
        'category': 't-shirts',
        'color': {'name': 'Washed Charcoal', 'hex': '#2E2E30'},
        'wardrobeEligible': True,
        'hasBuiltInHanger': False,
        'coverImage': f'/uploads/articles/{slug_a}/front-studio.webp',
        'cutoutImage': f'/uploads/articles/{slug_a}/wardrobe-cutout.png',
        'images': [
            f'/uploads/articles/{slug_a}/front-studio.webp',
            f'/uploads/articles/{slug_a}/back-studio.webp',
            f'/uploads/articles/{slug_a}/front-model.webp',
            f'/uploads/articles/{slug_a}/back-model.webp',
        ],
    })

    # B. 10.01.30 PM
    slug_b = 'ds-raw-seam-eye-star-tee'
    adir_b, odir_b = setup_article_dirs(slug_b)
    src_b = os.path.join(STAGING, 'B_10.01.30_PM')
    files_b = {
        'front-hanger': 'WhatsApp Image 2026-12-26 at 9.29.08 PM (1).jpeg',
        'back-hanger': 'WhatsApp Image 2026-12-26 at 9.29.08 PM.jpeg',
        'front-model': 'WhatsApp Image 2026-12-26 at 9.29.07 PM.jpeg',
        'back-model': 'WhatsApp Image 2026-12-26 at 9.29.07 PM (1).jpeg',
    }
    for key, fn in files_b.items():
        sp = os.path.join(src_b, fn)
        shutil.copy2(sp, os.path.join(odir_b, fn))
        save_responsive_4_5(Image.open(sp).convert('RGB'), adir_b, key, inner_pad_ratio=0.0)
    cut_b = extract_studio_cutout_b(os.path.join(src_b, files_b['front-hanger']), os.path.join(adir_b, 'wardrobe-cutout.png'))
    manifest['articles'].append({
        'group': 'B',
        'archive': 'WhatsApp Unknown 2026-12-26 at 10.01.30 PM.zip',
        'slug': slug_b,
        'title': 'DRIP SENSE RAW-SEAM EYE STAR TEE',
        'category': 't-shirts',
        'color': {'name': 'Vintage Charcoal', 'hex': '#464744'},
        'wardrobeEligible': True,
        'hasBuiltInHanger': True,
        'coverImage': f'/uploads/articles/{slug_b}/front-hanger.webp',
        'cutoutImage': f'/uploads/articles/{slug_b}/wardrobe-cutout.png',
        'images': [
            f'/uploads/articles/{slug_b}/front-hanger.webp',
            f'/uploads/articles/{slug_b}/back-hanger.webp',
            f'/uploads/articles/{slug_b}/front-model.webp',
            f'/uploads/articles/{slug_b}/back-model.webp',
        ],
    })

    # C. 10.01.37 PM
    slug_c = 'ds-katana-star-zip-hoodie'
    adir_c, odir_c = setup_article_dirs(slug_c)
    src_c = os.path.join(STAGING, 'C_10.01.37_PM')
    files_c = {
        'front': 'WhatsApp Image 2026-12-26 at 9.29.34 PM.jpeg',
        'back': 'WhatsApp Image 2026-12-26 at 9.29.34 PM (1).jpeg',
    }
    for key, fn in files_c.items():
        sp = os.path.join(src_c, fn)
        shutil.copy2(sp, os.path.join(odir_c, fn))
        save_responsive_4_5(Image.open(sp).convert('RGB'), adir_c, key, bg_color=(24, 22, 21), inner_pad_ratio=0.0)
    manifest['articles'].append({
        'group': 'C',
        'archive': 'WhatsApp Unknown 2026-12-26 at 10.01.37 PM.zip',
        'slug': slug_c,
        'title': 'DRIP SENSE KATANA & DS STAR ZIP HOODIE',
        'category': 'hoodies',
        'color': {'name': 'Washed Black', 'hex': '#1E2022'},
        'wardrobeEligible': False,
        'wardrobeExclusionReason': 'Source flat-lay framing crops sleeve cuffs; upload full uncropped garment photo for Wardrobe.',
        'coverImage': f'/uploads/articles/{slug_c}/front.webp',
        'images': [
            f'/uploads/articles/{slug_c}/front.webp',
            f'/uploads/articles/{slug_c}/back.webp',
        ],
    })

    # D. 10.01.55 PM
    slug_d = 'ds-california-23-vneck-jersey'
    adir_d, odir_d = setup_article_dirs(slug_d)
    src_d = os.path.join(STAGING, 'D_10.01.55_PM')
    fn_d_charcoal = 'WhatsApp Image 2026-12-26 at 9.42.04 PM.jpeg'
    fn_d_brown = 'WhatsApp Image 2026-12-26 at 9.42.04 PM (1).jpeg'
    shutil.copy2(os.path.join(src_d, fn_d_charcoal), os.path.join(odir_d, fn_d_charcoal))
    shutil.copy2(os.path.join(src_d, fn_d_brown), os.path.join(odir_d, fn_d_brown))
    crop_composite_halves(os.path.join(src_d, fn_d_charcoal), adir_d, 'charcoal', split_x=572, y_top=460, y_bot=1190)
    crop_composite_halves(os.path.join(src_d, fn_d_brown), adir_d, 'espresso', split_x=572, y_top=460, y_bot=1190)
    manifest['articles'].append({
        'group': 'D',
        'archive': 'WhatsApp Unknown 2026-12-26 at 10.01.55 PM.zip',
        'slug': slug_d,
        'title': 'DRIP SENSE CALIFORNIA 23 V-NECK JERSEY',
        'category': 't-shirts',
        'wardrobeEligible': False,
        'wardrobeExclusionReason': 'Composite side-by-side layout with overlapping sleeves; upload isolated garment flat-lay/hanger cutout for Wardrobe.',
        'variants': [
            {
                'colorName': 'Washed Charcoal',
                'colorHex': '#2A2B2D',
                'images': [
                    f'/uploads/articles/{slug_d}/charcoal-front.webp',
                    f'/uploads/articles/{slug_d}/charcoal-back.webp',
                    f'/uploads/articles/{slug_d}/charcoal-composite.webp',
                ],
            },
            {
                'colorName': 'Espresso Brown',
                'colorHex': '#3D312B',
                'images': [
                    f'/uploads/articles/{slug_d}/espresso-front.webp',
                    f'/uploads/articles/{slug_d}/espresso-back.webp',
                    f'/uploads/articles/{slug_d}/espresso-composite.webp',
                ],
            },
        ],
        'coverImage': f'/uploads/articles/{slug_d}/charcoal-front.webp',
        'images': [
            f'/uploads/articles/{slug_d}/charcoal-front.webp',
            f'/uploads/articles/{slug_d}/charcoal-back.webp',
            f'/uploads/articles/{slug_d}/charcoal-composite.webp',
            f'/uploads/articles/{slug_d}/espresso-front.webp',
            f'/uploads/articles/{slug_d}/espresso-back.webp',
            f'/uploads/articles/{slug_d}/espresso-composite.webp',
        ],
    })

    # E. 10.02.01 PM
    slug_e = 'ds-axepeak-flame-street-jersey'
    adir_e, odir_e = setup_article_dirs(slug_e)
    src_e = os.path.join(STAGING, 'E_10.02.01_PM')
    fn_e_brown = 'WhatsApp Image 2026-12-26 at 9.42.26 PM.jpeg'
    fn_e_charcoal = 'WhatsApp Image 2026-12-26 at 9.42.27 PM.jpeg'
    shutil.copy2(os.path.join(src_e, fn_e_brown), os.path.join(odir_e, fn_e_brown))
    shutil.copy2(os.path.join(src_e, fn_e_charcoal), os.path.join(odir_e, fn_e_charcoal))
    crop_composite_halves(os.path.join(src_e, fn_e_brown), adir_e, 'espresso', split_x=592, y_top=400, y_bot=1120)
    crop_composite_halves(os.path.join(src_e, fn_e_charcoal), adir_e, 'charcoal', split_x=592, y_top=400, y_bot=1120)
    manifest['articles'].append({
        'group': 'E',
        'archive': 'WhatsApp Unknown 2026-12-26 at 10.02.01 PM.zip',
        'slug': slug_e,
        'title': 'DRIP SENSE FLAME-PANELLED STREET JERSEY',
        'category': 't-shirts',
        'wardrobeEligible': False,
        'wardrobeExclusionReason': 'Composite side-by-side layout; upload isolated garment flat-lay/hanger cutout for Wardrobe.',
        'variants': [
            {
                'colorName': 'Espresso Brown',
                'colorHex': '#4B3B31',
                'images': [
                    f'/uploads/articles/{slug_e}/espresso-front.webp',
                    f'/uploads/articles/{slug_e}/espresso-back.webp',
                    f'/uploads/articles/{slug_e}/espresso-composite.webp',
                ],
            },
            {
                'colorName': 'Washed Charcoal',
                'colorHex': '#343638',
                'images': [
                    f'/uploads/articles/{slug_e}/charcoal-front.webp',
                    f'/uploads/articles/{slug_e}/charcoal-back.webp',
                    f'/uploads/articles/{slug_e}/charcoal-composite.webp',
                ],
            },
        ],
        'coverImage': f'/uploads/articles/{slug_e}/espresso-front.webp',
        'images': [
            f'/uploads/articles/{slug_e}/espresso-front.webp',
            f'/uploads/articles/{slug_e}/espresso-back.webp',
            f'/uploads/articles/{slug_e}/espresso-composite.webp',
            f'/uploads/articles/{slug_e}/charcoal-front.webp',
            f'/uploads/articles/{slug_e}/charcoal-back.webp',
            f'/uploads/articles/{slug_e}/charcoal-composite.webp',
        ],
    })

    # G. Separate Grey Wide-Leg Lower
    slug_g = 'ds-grey-wide-leg-fleece-lower'
    adir_g, odir_g = setup_article_dirs(slug_g)
    src_g = os.path.join(STAGING, 'G_GREY_LOWER', 'grey_lower_original.jpg')
    shutil.copy2(src_g, os.path.join(odir_g, 'grey_lower_original.jpg'))
    save_responsive_4_5(Image.open(src_g).convert('RGB'), adir_g, 'front-model', bg_color=(24, 24, 24), inner_pad_ratio=0.0)
    manifest['articles'].append({
        'group': 'G',
        'archive': 'Standalone image upload (grey lower)',
        'slug': slug_g,
        'title': 'DRIP SENSE GREY WIDE-LEG STAR LOWER',
        'category': 'pants',
        'color': {'name': 'Heather Grey', 'hex': '#9A9B9F'},
        'wardrobeEligible': False,
        'wardrobeExclusionReason': 'Supplied as model lower-body photograph; upload isolated full-garment trouser shot for Wardrobe clamp hanger.',
        'coverImage': f'/uploads/articles/{slug_g}/front-model.webp',
        'images': [f'/uploads/articles/{slug_g}/front-model.webp'],
    })

    with open(os.path.join(OUT_ARTICLES, 'import-manifest.json'), 'w') as f:
        json.dump(manifest, f, indent=2)

    # Verification sheets
    cut_sheet = Image.new('RGBA', (1000, 600), (24, 24, 24, 255))
    cut_a_t = cut_a.copy(); cut_a_t.thumbnail((420, 520))
    cut_b_t = cut_b.copy(); cut_b_t.thumbnail((420, 520))
    cut_sheet.paste(cut_a_t, (40, 40), cut_a_t)
    cut_sheet.paste(cut_b_t, (540, 40), cut_b_t)
    cut_sheet.save(os.path.join(SCRATCH, 'wardrobe_cutouts_check.png'))

    crop_sheet = Image.new('RGB', (1200, 750), (16, 16, 16))
    for i, path_rel in enumerate([
        f'{slug_d}/charcoal-front.webp',
        f'{slug_d}/charcoal-back.webp',
        f'{slug_e}/espresso-front.webp',
        f'{slug_e}/espresso-back.webp',
    ]):
        im = Image.open(os.path.join(OUT_ARTICLES, path_rel)).convert('RGB').resize((280, 350))
        crop_sheet.paste(im, (20 + i * 295, 20))
    for i, path_rel in enumerate([
        f'{slug_a}/front-studio.webp',
        f'{slug_b}/front-hanger.webp',
        f'{slug_c}/front.webp',
        f'{slug_g}/front-model.webp',
    ]):
        im = Image.open(os.path.join(OUT_ARTICLES, path_rel)).convert('RGB').resize((280, 350))
        crop_sheet.paste(im, (20 + i * 295, 385))
    crop_sheet.save(os.path.join(SCRATCH, 'articles_4_5_check.png'))
    print('Done cleanly!')


if __name__ == '__main__':
    prepare_logos()
    prepare_all_articles()
