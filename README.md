# HR Email Automation Platform

A modern React application for automating HR cold email campaigns with intelligent contact management and email personalization.

## Features

- 📊 Excel file upload and contact extraction
- 📧 Email template customization with personalization
- 👀 Email preview with real-time personalization
- ⚙️ Campaign settings and scheduling
- 📈 Dashboard with campaign tracking
- 🎨 Modern UI with Tailwind CSS
- 🔒 Security-first approach

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Linting**: ESLint with TypeScript support

## Prerequisites

- Node.js 18.18.0 or higher (compatible with current setup)
- npm or yarn package manager

## Getting Started

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd automailer
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start development server**

   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues automatically
- `npm run type-check` - Run TypeScript type checking

## Project Structure

```
src/
├── components/          # React components
│   ├── FileUpload.tsx   # Excel file upload component
│   ├── ContactList.tsx  # Contact management
│   ├── EmailTemplate.tsx # Email template editor
│   ├── EmailPreview.tsx # Email preview with personalization
│   ├── CampaignSettings.tsx # Campaign configuration
│   └── Dashboard.tsx    # Campaign dashboard
├── App.tsx             # Main application component
├── main.tsx           # Application entry point
├── index.css          # Global styles
└── vite-env.d.ts      # Vite type definitions
```

## Security Features

- Content Security Policy headers
- XSS protection
- Frame options security
- Input validation and sanitization
- TypeScript for type safety

## Best Practices Implemented

- ✅ TypeScript for type safety
- ✅ ESLint with strict rules
- ✅ Component-based architecture
- ✅ Responsive design
- ✅ Accessibility considerations
- ✅ Performance optimizations
- ✅ Security headers
- ✅ Code splitting

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

This project is licensed under the MIT License.
