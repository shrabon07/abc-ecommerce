export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#5a2d0c",
          dark: "#4a2408",
          darker: "#3d1d07",
          light: "#7a4520",
        },
        cream: "#faf3e7",
        gold: {
          DEFAULT: "#e8c896",
          light: "#f3e3c3",
          dark: "#c99a63",
        },
      },
      fontFamily: {
        display: ["Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
