const START_YEAR: number = 2025;
const CURRENT_YEAR: number = new Date().getFullYear();
const COPYRIGHT_LABEL: string =
  CURRENT_YEAR > START_YEAR
    ? `${START_YEAR}-${CURRENT_YEAR}`
    : START_YEAR.toString();

const Footer = () => {
  return (
    <footer className="w-full h-14 bg-card border-t border-secondary flex items-center justify-center">
      <p className="text-xs text-zinc-600">
        © <time dateTime={COPYRIGHT_LABEL}>{COPYRIGHT_LABEL}</time> Universidade Brasileira Livre.
      </p>
    </footer>
  );
};

export default Footer;
