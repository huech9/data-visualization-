# Medical Charges Analytics Dashboard 📊

An interactive data visualization dashboard analyzing medical charges data with stunning animations and insights.

![Dashboard Preview](https://img.shields.io/badge/Status-Ready%20for%20Deployment-success)
![Tech Stack](https://img.shields.io/badge/Tech-D3.js%20%7C%20Anime.js-blue)

## 🌟 Features

- **Interactive KPI Cards** - Key metrics with flip animations
- **6 Dynamic Visualizations**:
  - Smoker vs Non-Smoker Charge Comparison (Box Plot)
  - Age vs Charges Correlation (Scatter Plot)
  - BMI Distribution (Histogram)
  - Regional Analysis (Bar Chart)
  - Children Impact Analysis (Beeswarm Plot)
  - Multi-dimensional Heatmap (Age × BMI × Charges)
- **Smooth Animations** - Powered by Anime.js
- **Responsive Design** - Works on all devices
- **Glassmorphism UI** - Modern, premium design

## 🚀 Quick Start

### Local Development

1. Clone or download this repository
2. Open `index.html` in a modern web browser
3. That's it! No build process required.

**Note**: Due to CORS restrictions, you may need to run a local server:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (http-server)
npx http-server

# Using PHP
php -S localhost:8000
```

Then visit `http://localhost:8000`

## 📦 Deploy to Netlify

### Option 1: Drag & Drop (Easiest)

1. Go to [Netlify](https://app.netlify.com/)
2. Sign up or log in
3. Drag the entire project folder to the Netlify dashboard
4. Your site will be live in seconds!

### Option 2: Git Integration (Recommended)

1. Push your code to GitHub/GitLab/Bitbucket
2. Go to [Netlify](https://app.netlify.com/)
3. Click "New site from Git"
4. Connect your repository
5. Configure build settings:
   - **Build command**: Leave empty
   - **Publish directory**: `.` (root)
6. Click "Deploy site"

### Option 3: Netlify CLI

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Deploy
netlify deploy --prod
```

When prompted:
- **Publish directory**: `.` (just press Enter)
- Confirm deployment

## 🎨 Technology Stack

- **HTML5** - Semantic structure
- **CSS3** - Glassmorphism, gradients, responsive grid
- **D3.js v7** - Data visualization library
- **Anime.js v3** - Animation engine
- **Vanilla JavaScript** - No framework dependencies

## 📊 Dataset

The dashboard visualizes the `medical-charges.csv` dataset containing:
- **1,339 records** of patient medical charges
- **7 fields**: age, sex, bmi, children, smoker, region, charges
- **Age range**: 18-64 years
- **Charge range**: $1,121 - $63,770

## 🎯 Key Insights

The dashboard reveals:
1. **Smoking Impact**: Smokers have 3-4x higher charges
2. **Age Factor**: Charges increase with age, especially 50+
3. **BMI Correlation**: Higher BMI correlates with higher charges
4. **Regional Variations**: Different average charges across regions
5. **Children Effect**: Minimal impact on charges

## 📁 Project Structure

```
data-visualization/
├── index.html              # Main HTML file
├── netlify.toml           # Netlify configuration
├── README.md              # This file
├── DASHBOARD_PLAN.md      # Detailed planning document
├── medical-charges.csv    # Dataset
├── css/
│   ├── main.css          # Global styles
│   ├── kpi-cards.css     # KPI card styles
│   ├── charts.css        # Chart-specific styles
│   └── animations.css    # Animation styles
└── js/
    ├── data-loader.js    # CSV data loading
    ├── kpi-cards.js      # KPI card logic
    ├── animations.js     # Anime.js animations
    └── main.js           # Main application
```

## 🔧 Configuration

### Netlify Configuration

The `netlify.toml` file includes:
- Security headers (X-Frame-Options, CSP, etc.)
- Cache control for static assets
- SPA redirect rules

### Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Opera 76+

## 🎨 Customization

### Color Palette

Edit `css/main.css` to change colors:

```css
:root {
  --primary: #1e3a8a;      /* Deep Blue */
  --secondary: #14b8a6;    /* Vibrant Teal */
  --accent: #f97316;       /* Coral */
  --smoker: #ef4444;       /* Red */
  --non-smoker: #10b981;   /* Green */
  --background: #0f172a;   /* Dark Mode */
}
```

### Chart Configuration

Modify chart parameters in `js/main.js`:
- Margins, dimensions
- Color scales
- Animation timings
- Bin sizes

## 📱 Responsive Breakpoints

- **Desktop**: 1024px+
- **Tablet**: 768px - 1023px
- **Mobile**: < 768px

## 🐛 Troubleshooting

### Data not loading?

- Ensure you're running a local server (not `file://`)
- Check browser console for errors
- Verify `medical-charges.csv` is in the root directory

### Charts not appearing?

- Check that D3.js and Anime.js CDN links are accessible
- Verify JavaScript is enabled in your browser
- Check browser console for errors

### Deployment issues?

- Ensure all files are included in the deployment
- Check Netlify build logs for errors
- Verify `netlify.toml` is in the root directory

## 📄 License

This project is open source and available for educational purposes.

## 🙏 Credits

- **D3.js** - Data visualization library
- **Anime.js** - Animation library
- **Google Fonts** - Inter font family
- **Dataset** - Medical charges dataset

## 📞 Support

For issues or questions:
1. Check the browser console for errors
2. Review the `DASHBOARD_PLAN.md` for implementation details
3. Ensure all dependencies are loaded correctly

---

**Built with ❤️ using D3.js and Anime.js**

Ready to deploy! 🚀
