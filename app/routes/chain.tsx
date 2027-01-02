import { useNavigate } from "react-router";
import { CountryChainPage } from "../components/CountryChainPage";
import type { Route } from "./+types/chain";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Country Chain — Geodle" },
    { name: "description", content: "Link countries together by shared borders, languages, currencies, and religions in the daily Country Chain puzzle." },
    { tagName: "link", rel: "canonical", href: "https://geodle.me/chain" },
  ];
}

export default function Chain() {
  const navigate = useNavigate();
  return <CountryChainPage onHome={() => navigate('/')} />;
}
