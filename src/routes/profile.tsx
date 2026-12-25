import { createFileRoute } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/section-header";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile and Settings — Twiggy Genie" },
      { name: "description", content: "Manage your Twiggy Genie profile, food preferences and notifications." },
      { property: "og:title", content: "Profile and Settings — Twiggy Genie" },
      { property: "og:description", content: "Manage your Twiggy Genie profile, food preferences and notifications." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

// Values match the dataset's own diet and allergen vocabulary.
const diets = [
  { value: "veg", label: "Vegetarian" },
  { value: "egg", label: "Eggetarian" },
  { value: "nonveg", label: "Non-vegetarian" },
];
const allergens = ["dairy", "egg", "gluten", "peanut", "shellfish", "soy", "tree_nut"];

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-6">
      <h2 className="mb-4 text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

function ProfilePage() {
  const [diet, setDiet] = useState("veg");
  const [avoid, setAvoid] = useState<string[]>([]);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <PageHeader title="Profile and Settings" description="Your details and food preferences." />

      <div role="status" className="flex items-start gap-2 rounded-2xl border border-border bg-accent px-4 py-3 text-sm text-accent-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <p>Sign-in isn't available yet. Anything you change here is not saved and resets when you reload.</p>
      </div>

      <Card title="Account">
        <div className="mb-5 flex items-center gap-4">
          <Avatar className="size-14">
            <AvatarFallback className="bg-accent text-lg font-bold text-accent-foreground">G</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="font-semibold">Guest</p>
            <p className="text-sm text-muted-foreground">Not signed in</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" autoComplete="name" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" type="tel" autoComplete="tel" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="address">Delivery address</Label>
            <Input id="address" autoComplete="street-address" />
          </div>
        </div>
      </Card>

      <Card title="Food preferences">
        <p className="mb-2 text-sm font-medium">Diet</p>
        <RadioGroup value={diet} onValueChange={setDiet} className="flex flex-wrap gap-x-6 gap-y-2">
          {diets.map((d) => (
            <div key={d.value} className="flex items-center gap-2">
              <RadioGroupItem id={`diet-${d.value}`} value={d.value} />
              <Label htmlFor={`diet-${d.value}`}>{d.label}</Label>
            </div>
          ))}
        </RadioGroup>
        <p className="mb-2 mt-5 text-sm font-medium">Allergens to avoid</p>
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
          {allergens.map((a) => (
            <div key={a} className="flex items-center gap-2">
              <Checkbox
                id={`allergen-${a}`}
                checked={avoid.includes(a)}
                onCheckedChange={(on) => setAvoid((prev) => (on === true ? [...prev, a] : prev.filter((x) => x !== a)))}
              />
              <Label htmlFor={`allergen-${a}`} className="capitalize">
                {a.replace("_", " ")}
              </Label>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Notifications">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="notify-orders">Order updates</Label>
            <Switch id="notify-orders" defaultChecked />
          </div>
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="notify-offers">Offers and recommendations</Label>
            <Switch id="notify-offers" />
          </div>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button className="rounded-full px-6" disabled>
          Save changes
        </Button>
      </div>
    </div>
  );
}
