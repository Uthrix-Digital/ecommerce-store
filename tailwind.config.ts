import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";
import plugin from "tailwindcss/plugin";

export default {
    content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	extend: {
  		fontFamily: {
  			sans: ['var(--font-comfortaa)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
  			heading: ['"Chalkboard SE"', 'var(--font-comic-neue)', 'cursive'],
  			display: ['var(--font-baloo)', 'var(--font-comfortaa)', 'sans-serif'],
  			price: ['var(--font-poppins)', 'ui-sans-serif', 'sans-serif']
  		},
  		colors: {
  			brand: {
  				blue: '#0F83B2',
  				teal: '#1096B5',
  				sky: '#12AEE0',
  				yellow: '#FFE926',
  				red: '#F27373',
  				green: '#25BF0C',
  				orange: '#E87B16',
  				mint: '#06C825',
  				slate: '#375259',
  				ink: '#191919',
  				ink2: '#2D2D2D',
  				body: '#4A4748',
  				gray: '#7F7F7F',
  				line: '#D4D4D4',
  				pink: '#F8EDF8',
  				blush: '#FAEFEF'
  			},
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			}
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		}
  	}
  },
	plugins: [
		tailwindcssAnimate,
		// `standalone:` applies only when running as the installed app (PWA)
		plugin(({ addVariant }) => {
			addVariant('standalone', '@media (display-mode: standalone)');
		}),
	],
} satisfies Config;
