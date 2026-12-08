import { VOCAB } from "../data";
import { useApp } from "../hooks/useAppContext";

export function CategoryBar() {
  const { cat, setCat } = useApp();
  return (
    <div className="pill-strip" aria-label="ເລືອກໝວດຄຳສັບ">
      {Object.entries(VOCAB).map(([key, item]) => (
        <button
          key={key}
          className="chip"
          aria-pressed={cat === key}
          onClick={() => setCat(key)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
