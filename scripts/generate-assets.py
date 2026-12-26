import os

uploads_dir = r'd:\CLOTH_STORE\storage\uploads'
os.makedirs(uploads_dir, exist_ok=True)

garments = {
    'hoodie': '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 700" width="600" height="700">
      <defs>
        <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="20" stdDeviation="18" flood-opacity="0.18" flood-color="#1C1B19"/>
        </filter>
      </defs>
      <path d="M300 40 C300 20 280 20 280 35 C280 50 300 65 300 80" fill="none" stroke="#8B7E74" stroke-width="6" stroke-linecap="round"/>
      <path d="M170 120 L300 80 L430 120" fill="none" stroke="#B8977E" stroke-width="10" stroke-linecap="round"/>
      <g filter="url(#shadow)">
        <path d="M180 120 L90 280 L140 300 L210 220 Z" fill="VAR_COLOR"/>
        <path d="M420 120 L510 280 L460 300 L390 220 Z" fill="VAR_COLOR"/>
        <path d="M190 130 C240 145 360 145 410 130 L435 480 C435 495 420 505 405 505 L195 505 C180 505 165 495 165 480 Z" fill="VAR_COLOR"/>
        <path d="M220 370 L380 370 L395 470 L205 470 Z" fill="VAR_COLOR" stroke="rgba(0,0,0,0.15)" stroke-width="2"/>
        <path d="M230 130 C230 70 370 70 370 130 C340 160 260 160 230 130 Z" fill="VAR_COLOR" stroke="rgba(0,0,0,0.2)" stroke-width="3"/>
        <path d="M280 145 Q275 220 285 270" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="4" stroke-linecap="round"/>
        <path d="M320 145 Q325 220 315 270" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="4" stroke-linecap="round"/>
        <path d="M165 485 L435 485 L435 515 C435 520 430 525 425 525 L175 525 C170 525 165 520 165 515 Z" fill="VAR_COLOR" opacity="0.9"/>
      </g>
    </svg>''',

    'tshirt': '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 700" width="600" height="700">
      <defs>
        <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="20" stdDeviation="18" flood-opacity="0.18" flood-color="#1C1B19"/>
        </filter>
      </defs>
      <path d="M300 40 C300 20 280 20 280 35 C280 50 300 65 300 80" fill="none" stroke="#8B7E74" stroke-width="6" stroke-linecap="round"/>
      <path d="M180 115 L300 80 L420 115" fill="none" stroke="#B8977E" stroke-width="9" stroke-linecap="round"/>
      <g filter="url(#shadow)">
        <path d="M200 110 L100 210 L145 245 L215 190 Z" fill="VAR_COLOR"/>
        <path d="M400 110 L500 210 L455 245 L385 190 Z" fill="VAR_COLOR"/>
        <path d="M200 110 C250 125 350 125 400 110 L425 490 L175 490 Z" fill="VAR_COLOR"/>
        <path d="M255 105 C270 125 330 125 345 105 C330 95 270 95 255 105 Z" fill="none" stroke="rgba(0,0,0,0.25)" stroke-width="4"/>
      </g>
    </svg>''',

    'shirt': '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 700" width="600" height="700">
      <defs>
        <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="20" stdDeviation="18" flood-opacity="0.18" flood-color="#1C1B19"/>
        </filter>
      </defs>
      <path d="M300 40 C300 20 280 20 280 35 C280 50 300 65 300 80" fill="none" stroke="#8B7E74" stroke-width="6" stroke-linecap="round"/>
      <path d="M175 115 L300 80 L425 115" fill="none" stroke="#B8977E" stroke-width="9" stroke-linecap="round"/>
      <g filter="url(#shadow)">
        <path d="M190 110 L85 260 L135 285 L205 200 Z" fill="VAR_COLOR"/>
        <path d="M410 110 L515 260 L465 285 L395 200 Z" fill="VAR_COLOR"/>
        <path d="M195 110 C250 120 350 120 405 110 L425 500 L175 500 Z" fill="VAR_COLOR"/>
        <path d="M260 100 L300 140 L280 145 L250 105 Z" fill="VAR_COLOR" stroke="rgba(0,0,0,0.25)" stroke-width="2"/>
        <path d="M340 100 L300 140 L320 145 L350 105 Z" fill="VAR_COLOR" stroke="rgba(0,0,0,0.25)" stroke-width="2"/>
        <line x1="300" y1="140" x2="300" y2="500" stroke="rgba(0,0,0,0.18)" stroke-width="2"/>
        <circle cx="300" cy="180" r="4" fill="#E5E0D8" stroke="#1C1B19" stroke-width="1"/>
        <circle cx="300" cy="240" r="4" fill="#E5E0D8" stroke="#1C1B19" stroke-width="1"/>
        <circle cx="300" cy="300" r="4" fill="#E5E0D8" stroke="#1C1B19" stroke-width="1"/>
        <circle cx="300" cy="360" r="4" fill="#E5E0D8" stroke="#1C1B19" stroke-width="1"/>
        <circle cx="300" cy="420" r="4" fill="#E5E0D8" stroke="#1C1B19" stroke-width="1"/>
      </g>
    </svg>''',

    'trouser': '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 700" width="600" height="700">
      <defs>
        <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="20" stdDeviation="18" flood-opacity="0.18" flood-color="#1C1B19"/>
        </filter>
      </defs>
      <rect x="180" y="90" width="240" height="14" rx="4" fill="#B8977E"/>
      <path d="M300 50 C300 30 280 30 280 45 C280 60 300 75 300 90" fill="none" stroke="#8B7E74" stroke-width="6" stroke-linecap="round"/>
      <g filter="url(#shadow)">
        <rect x="200" y="110" width="200" height="28" rx="2" fill="VAR_COLOR"/>
        <path d="M200 138 L160 580 L270 580 L290 280 Z" fill="VAR_COLOR" stroke="rgba(0,0,0,0.15)" stroke-width="1.5"/>
        <path d="M400 138 L440 580 L330 580 L310 280 Z" fill="VAR_COLOR" stroke="rgba(0,0,0,0.15)" stroke-width="1.5"/>
        <line x1="235" y1="138" x2="215" y2="500" stroke="rgba(255,255,255,0.15)" stroke-width="2"/>
        <line x1="365" y1="138" x2="385" y2="500" stroke="rgba(255,255,255,0.15)" stroke-width="2"/>
      </g>
    </svg>''',

    'jacket': '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 700" width="600" height="700">
      <defs>
        <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="20" stdDeviation="18" flood-opacity="0.18" flood-color="#1C1B19"/>
        </filter>
      </defs>
      <path d="M300 40 C300 20 280 20 280 35 C280 50 300 65 300 80" fill="none" stroke="#8B7E74" stroke-width="6" stroke-linecap="round"/>
      <path d="M160 115 L300 80 L440 115" fill="none" stroke="#B8977E" stroke-width="10" stroke-linecap="round"/>
      <g filter="url(#shadow)">
        <path d="M180 110 L70 300 L125 320 L210 210 Z" fill="VAR_COLOR"/>
        <path d="M420 110 L530 300 L475 320 L390 210 Z" fill="VAR_COLOR"/>
        <path d="M190 110 C250 125 350 125 410 110 L445 520 L155 520 Z" fill="VAR_COLOR"/>
        <line x1="300" y1="120" x2="300" y2="520" stroke="#C5A880" stroke-width="4" stroke-dasharray="6 3"/>
        <rect x="294" y="200" width="12" height="20" rx="3" fill="#8B7E74"/>
        <rect x="180" y="370" width="80" height="70" rx="4" fill="VAR_COLOR" stroke="rgba(0,0,0,0.2)" stroke-width="2"/>
        <rect x="340" y="370" width="80" height="70" rx="4" fill="VAR_COLOR" stroke="rgba(0,0,0,0.2)" stroke-width="2"/>
      </g>
    </svg>'''
}

colors = {
    'sand': '#D6CEC2',
    'charcoal': '#232220',
    'clay': '#B25E3B',
    'olive': '#585C4F',
    'navy': '#222938',
    'grey': '#9B9995',
    'bone': '#EDE8E0',
    'crimson': '#68222A'
}

count = 0
for g_name, svg_tpl in garments.items():
    for c_name, hex_code in colors.items():
        fname = f'{g_name}_{c_name}.svg'
        svg_content = svg_tpl.replace('VAR_COLOR', hex_code)
        fpath = os.path.join(uploads_dir, fname)
        with open(fpath, 'w', encoding='utf-8') as f:
            f.write(svg_content)
        count += 1

print(f'Successfully generated {count} garment vector assets in {uploads_dir}')
