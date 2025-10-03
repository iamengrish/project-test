// src/components/Card.jsx
import { Link } from "react-router-dom";

const Card = ({ id, title, description, image_url }) => {
  return (
    <div className="rounded-xl overflow-hidden border border-nav hover:scale-[1.01] duration-300">
      <Link to={`/course/${id}`}>
        <img
          src={image_url || "/fallback.jpg"}
          alt={title}
          className="w-full h-48 object-cover"
        />
        <div className="p-3 text-left bg-title">
          <h3 className="text-bc font-semibold">{title}</h3>
          <p className="text-secondary text-sm line-clamp-2">
            {description || "No description"}
          </p>
        </div>
      </Link>
    </div>
  );
};

export default Card;
