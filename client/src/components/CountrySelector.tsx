import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown, Flag } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";

// Ülke listesi örnekleri
const COUNTRIES = [
  { value: "tr", label: "Türkiye", flag: "🇹🇷" },
  { value: "az", label: "Azerbaycan", flag: "🇦🇿" },
  { value: "us", label: "Amerika Birleşik Devletleri", flag: "🇺🇸" },
  { value: "gb", label: "Birleşik Krallık", flag: "🇬🇧" },
  { value: "de", label: "Almanya", flag: "🇩🇪" },
  { value: "fr", label: "Fransa", flag: "🇫🇷" },
  { value: "it", label: "İtalya", flag: "🇮🇹" },
  { value: "es", label: "İspanya", flag: "🇪🇸" },
  { value: "jp", label: "Japonya", flag: "🇯🇵" },
  { value: "cn", label: "Çin", flag: "🇨🇳" },
  { value: "ru", label: "Rusya", flag: "🇷🇺" },
  { value: "br", label: "Brezilya", flag: "🇧🇷" },
  { value: "in", label: "Hindistan", flag: "🇮🇳" },
  { value: "au", label: "Avustralya", flag: "🇦🇺" },
  { value: "ca", label: "Kanada", flag: "🇨🇦" },
  { value: "nl", label: "Hollanda", flag: "🇳🇱" },
  { value: "se", label: "İsveç", flag: "🇸🇪" },
  { value: "no", label: "Norveç", flag: "🇳🇴" },
  { value: "dk", label: "Danimarka", flag: "🇩🇰" },
  { value: "fi", label: "Finlandiya", flag: "🇫🇮" },
  { value: "pl", label: "Polonya", flag: "🇵🇱" },
  { value: "at", label: "Avusturya", flag: "🇦🇹" },
  { value: "ch", label: "İsviçre", flag: "🇨🇭" },
  { value: "be", label: "Belçika", flag: "🇧🇪" },
  { value: "pt", label: "Portekiz", flag: "🇵🇹" },
  { value: "gr", label: "Yunanistan", flag: "🇬🇷" },
  { value: "kr", label: "Güney Kore", flag: "🇰🇷" },
  { value: "za", label: "Güney Afrika", flag: "🇿🇦" },
  { value: "mx", label: "Meksika", flag: "🇲🇽" },
  { value: "ar", label: "Arjantin", flag: "🇦🇷" },
  { value: "sg", label: "Singapur", flag: "🇸🇬" },
];

type Country = {
  value: string;
  label: string;
  flag: string;
};

interface CountrySelectorProps {
  onSelect: (countries: Country[]) => void;
  maxSelections?: number;
  initialSelections?: Country[];
  required?: boolean;
  placeholder?: string;
}

export default function CountrySelector({
  onSelect,
  maxSelections = 5,
  initialSelections = [],
  required = false,
  placeholder = "Bir ülke seçin",
}: CountrySelectorProps) {
  const [open, setOpen] = useState(false);
  const [selectedCountries, setSelectedCountries] = useState<Country[]>(initialSelections);

  const handleSelect = (country: Country) => {
    let newSelection: Country[];

    // Eğer zaten seçiliyse, kaldır
    if (selectedCountries.some((c) => c.value === country.value)) {
      newSelection = selectedCountries.filter((c) => c.value !== country.value);
    } else {
      // Eğer maksimum seçim sayısına ulaşıldıysa, ilk seçimi kaldır ve yeni seçimi ekle
      if (selectedCountries.length >= maxSelections) {
        newSelection = [...selectedCountries.slice(1), country];
      } else {
        // Değilse, sadece yeni seçimi ekle
        newSelection = [...selectedCountries, country];
      }
    }

    setSelectedCountries(newSelection);
    onSelect(newSelection);
  };

  // Seçimleri ana bileşene bildir
  useEffect(() => {
    onSelect(selectedCountries);
  }, []);

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
          >
            {selectedCountries.length > 0
              ? `${selectedCountries.length} ülke seçildi`
              : placeholder}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="p-0" align="start">
          <Command>
            <CommandInput placeholder="Ülke ara..." />
            <CommandEmpty>Ülke bulunamadı.</CommandEmpty>
            <ScrollArea className="h-72">
              <CommandGroup>
                {COUNTRIES.map((country) => (
                  <CommandItem
                    key={country.value}
                    onSelect={() => {
                      handleSelect(country);
                      setOpen(true); // Açık tut ki kullanıcı başka seçimler de yapabilsin
                    }}
                    className="flex items-center"
                  >
                    <div className="mr-2 w-6">{country.flag}</div>
                    <span>{country.label}</span>
                    <Check
                      className={cn(
                        "ml-auto h-4 w-4",
                        selectedCountries.some((c) => c.value === country.value)
                          ? "opacity-100"
                          : "opacity-0"
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </ScrollArea>
          </Command>
        </PopoverContent>
      </Popover>

      {/* Seçili ülkeler listesi */}
      {selectedCountries.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {selectedCountries.map((country) => (
            <Badge
              key={country.value}
              className="flex items-center gap-1.5"
              variant="secondary"
            >
              <span>{country.flag}</span>
              {country.label}
              <button
                type="button"
                className="ml-1 rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
                onClick={() => handleSelect(country)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  className="h-3 w-3 fill-current"
                >
                  <path d="M6.225 4.811a1 1 0 00-1.414 1.414L10.586 12 4.81 17.775a1 1 0 101.414 1.414L12 13.414l5.775 5.775a1 1 0 001.414-1.414L13.414 12l5.775-5.775a1 1 0 00-1.414-1.414L12 10.586 6.225 4.81z" />
                </svg>
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}