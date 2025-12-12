# Vibe Chart - DCA Strategy Simulator

A modern web application for simulating and optimizing Dollar Cost Averaging (DCA) strategies with historical data.

## Features

### 🏠 **Home Page**
- Overview of application features
- Quick navigation to all tools
- Clear presentation of main functionality

### 📊 **Dataset Manager**
- Manage multiple datasets (BTC, ETH, custom data)
- Upload custom datasets via CSV/JSON
- View dataset metadata and statistics
- Export datasets

### 🚀 **Simulation Runner**
- Interactive parameter configuration
- Real-time simulation execution
- Comprehensive results display
- Strategy preset management
- Export results to CSV/JSON

### 🎯 **Parameter Optimization**
- Automated testing of parameter combinations
- Grid search optimization
- Performance ranking
- One-click parameter application

### 🔄 **Strategy Comparison**
- Side-by-side strategy comparison
- Interactive chart overlays
- Performance metrics table
- Color-coded results

### 📈 **Data Visualizer**
- Interactive price charts
- Moving averages
- Customizable time periods
- Export capabilities

### ⚙️ **Settings & Presets**
- Dark/Light theme support
- Multi-language support (EN/PL)
- Default parameter management
- Settings import/export
- Built-in strategy templates

## Technology Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS + shadcn/ui
- **Charts**: Recharts
- **State Management**: Zustand
- **Internationalization**: i18next
- **Icons**: Lucide React

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
├── components/
│   ├── ui/                # shadcn/ui components
│   ├── features/          # Feature-specific components
│   ├── layout/            # Layout components
│   └── providers/         # Context providers
├── lib/                   # Utility functions
├── store/                 # Zustand state stores
├── types/                 # TypeScript type definitions
└── hooks/                 # Custom React hooks
```

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000)

### Build for Production

```bash
npm run build
npm start
```

## Usage Guide

### 1. Dataset Management
- Navigate to "Datasets" page
- Upload CSV files with format: `timestamp,price`
- Upload JSON files with format: `[{timestamp: number, price: number}]`
- View and manage your datasets

### 2. Running Simulations
- Go to "Simulation" page
- Select a dataset and time period
- Configure DCA strategy parameters:
  - **Base Buy Amount**: Regular purchase amount
  - **Buy Interval**: Time between purchases
  - **DIP Strategy**: Enhanced buying during price drops
  - **Rise Strategy**: Reduced buying or selling during price rises
- Apply preset strategies or save custom ones
- Run simulation and view results
- Export results as CSV or JSON

### 3. Parameter Optimization
- Navigate to "Optimization" page
- Define parameter ranges for testing
- Run optimization to find best-performing strategies
- Apply optimal parameters to simulations

### 4. Strategy Comparison
- Use "Compare" page to test multiple strategies
- Configure different parameter sets
- View side-by-side performance comparison
- Analyze results in interactive charts

### 5. Data Visualization
- Access "Visualizer" page for raw data analysis
- View price charts with moving averages
- Customize time periods and chart options
- Export charts (feature ready for enhancement)

## Features & Specifications

### Simulation Engine
- Implements DCA with dip buying and rise selling strategies
- Configurable parameters for risk management
- Historical data backtesting
- Real-time profit/loss calculations

### Built-in Strategy Templates
- **Conservative DCA**: Low-risk, steady accumulation
- **Aggressive DIP Hunter**: High-risk, maximum dip exploitation
- **Balanced Strategy**: Moderate risk/reward approach
- **Weekly Accumulator**: Consistent weekly purchasing

### Data Format Support
- **PricePoint**: `{timestamp: number, price: number}`
- **Period**: `{start: number, end: number}`
- **CSV**: Headers supported, timestamp/price columns
- **JSON**: Array of PricePoint objects

### Export Capabilities
- Simulation results with transaction details
- Parameter configurations
- Strategy presets
- Application settings
- Chart data (ready for enhancement)

## Architecture

### State Management
- **App Store**: Theme, language, global settings
- **Simulation Store**: Parameters, results, datasets
- **Preset Store**: Strategy templates and custom presets

### Engine Integration
- Utilizes existing simulation engine from `./engine` folder
- Maintains compatibility with original algorithm
- Enhanced with additional features and optimizations

### Responsive Design
- Mobile-first approach
- Adaptive layouts for all screen sizes
- Touch-friendly interface elements

### Performance Optimizations
- Client-side simulation execution
- Efficient data filtering and processing
- Optimized chart rendering
- Local storage persistence

## Development

### Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - TypeScript type checking

### Code Quality
- TypeScript strict mode enabled
- ESLint configuration
- Component-based architecture
- Consistent naming conventions

## Future Enhancements

- Server-side simulation processing
- Advanced chart export functionality
- Additional dataset sources
- Portfolio tracking features
- Backtesting performance analytics
- Social sharing of strategies
- API integration for live data

## License

This project is for educational and research purposes.

## Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

---

**Built with ❤️ using modern web technologies**