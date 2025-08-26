import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground">
      <div className="text-center">
        <h1 className="text-9xl font-black text-primary">404</h1>
        <p className="text-2xl md:text-3xl font-bold text-text-primary mt-4">
          Page Not Found
        </p>
        <p className="text-text-secondary mt-4 mb-8">
          Sorry, the page you are looking for does not exist.
        </p>
        <Button asChild>
          <Link to="/">Return to Home</Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
