import { ThemeToggle } from "@/components/ThemeToggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 bg-background px-4 sm:px-6">
      <div className="w-full flex-1 md:hidden">
        <Button variant="ghost" size="icon" className="h-9 w-9">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle menu</span>
        </Button>
      </div>
      <div className="flex flex-1 items-center justify-end gap-4 ml-auto">
        <ThemeToggle />
        <Avatar className="h-8 w-8 cursor-pointer border border-border">
          <AvatarImage src="/placeholder-user.jpg" alt="User" />
          <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-medium">JD</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
