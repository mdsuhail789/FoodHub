import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="mt-14 border-t border-orange-100 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <span className="text-sm font-extrabold text-[#F97316]">FoodHub</span>
          <span>· Fresh. Fast. Delivered hot.</span>
        </div>
        <div className="flex items-center gap-5 font-medium">
          <Link to="/foods" className="hover:text-[#F97316]">
            Menu
          </Link>
          <Link to="/" className="hover:text-[#F97316]">
            Kitchens
          </Link>
          <Link to="/login" className="hover:text-[#F97316]">
            Account
          </Link>
        </div>
      </div>
    </footer>
  );
}
