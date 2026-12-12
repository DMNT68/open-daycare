export type BadgeTone = "alert" | "action";

export type ChildBadge = {
  label: string;
  tone: BadgeTone;
};

export type ParentStatus = "active" | "pending";

export type LinkedParent = {
  id: string;
  name: string;
  initial: string;
  avatarColor: string;
  relationship: string;
  status: ParentStatus;
};

export type Child = {
  id: string;
  firstName: string;
  lastName: string;
  ageYears: number;
  initial: string;
  avatarColor: string;
  badge?: ChildBadge;
  parents: LinkedParent[];
  birthDateLabel: string;
  joinedLabel: string;
  allergiesNote?: string;
};

export const children: Child[] = [
  {
    id: "1",
    firstName: "Mateo",
    lastName: "Fernández",
    ageYears: 3,
    initial: "M",
    avatarColor: "bg-[#A9D9E8] text-[#1F7A93]",
    badge: { label: "MANÍ", tone: "alert" },
    parents: [
      {
        id: "lucia-fernandez",
        name: "Lucía Fernández",
        initial: "L",
        avatarColor: "bg-[#C9B6E8] text-white",
        relationship: "Mamá",
        status: "active",
      },
      {
        id: "diego-fernandez",
        name: "Diego Fernández",
        initial: "D",
        avatarColor: "bg-[#A9C7E8] text-white",
        relationship: "Papá",
        status: "pending",
      },
    ],
    birthDateLabel: "12 mar 2022",
    joinedLabel: "feb 2025",
    allergiesNote:
      "Alergia al maní. Evitar frutos secos. Lleva inhalador en la mochila.",
  },
  {
    id: "2",
    firstName: "Sofía",
    lastName: "Méndez",
    ageYears: 2,
    initial: "S",
    avatarColor: "bg-[#F4B8CC] text-[#C44A7A]",
    parents: [
      {
        id: "paula-mendez",
        name: "Paula Méndez",
        initial: "P",
        avatarColor: "bg-[#C9B6E8] text-white",
        relationship: "Mamá",
        status: "active",
      },
    ],
    birthDateLabel: "8 ago 2023",
    joinedLabel: "mar 2025",
  },
  {
    id: "3",
    firstName: "Benjamín",
    lastName: "Ruiz",
    ageYears: 3,
    initial: "B",
    avatarColor: "bg-[#B9DEC4] text-[#3E8B62]",
    parents: [
      {
        id: "martin-ruiz",
        name: "Martín Ruiz",
        initial: "M",
        avatarColor: "bg-[#A9C7E8] text-white",
        relationship: "Papá",
        status: "active",
      },
      {
        id: "carla-dominguez",
        name: "Carla Domínguez",
        initial: "C",
        avatarColor: "bg-[#C9B6E8] text-white",
        relationship: "Mamá",
        status: "active",
      },
    ],
    birthDateLabel: "21 ene 2022",
    joinedLabel: "feb 2024",
  },
  {
    id: "4",
    firstName: "Valentina",
    lastName: "Soto",
    ageYears: 2,
    initial: "V",
    avatarColor: "bg-[#F4DC8E] text-[#9A7B1E]",
    badge: { label: "VINCULAR", tone: "action" },
    parents: [],
    birthDateLabel: "3 nov 2023",
    joinedLabel: "ago 2025",
  },
  {
    id: "5",
    firstName: "Tomás",
    lastName: "Díaz",
    ageYears: 3,
    initial: "T",
    avatarColor: "bg-[#C9B6E8] text-[#7B5FC0]",
    badge: { label: "LACTOSA", tone: "alert" },
    parents: [
      {
        id: "julian-diaz",
        name: "Julián Díaz",
        initial: "J",
        avatarColor: "bg-[#A9C7E8] text-white",
        relationship: "Papá",
        status: "active",
      },
    ],
    birthDateLabel: "17 may 2022",
    joinedLabel: "feb 2025",
    allergiesNote:
      "Intolerancia a la lactosa. Ofrecer leche sin lactosa en las meriendas.",
  },
  {
    id: "6",
    firstName: "Emma",
    lastName: "Castro",
    ageYears: 2,
    initial: "E",
    avatarColor: "bg-[#F4B8CC] text-[#C44A7A]",
    parents: [
      {
        id: "mariana-castro",
        name: "Mariana Castro",
        initial: "M",
        avatarColor: "bg-[#C9B6E8] text-white",
        relationship: "Mamá",
        status: "active",
      },
    ],
    birthDateLabel: "9 sep 2023",
    joinedLabel: "mar 2025",
  },
  {
    id: "7",
    firstName: "Lucas",
    lastName: "Romero",
    ageYears: 3,
    initial: "L",
    avatarColor: "bg-[#A9D9E8] text-[#1F7A93]",
    parents: [
      {
        id: "pablo-romero",
        name: "Pablo Romero",
        initial: "P",
        avatarColor: "bg-[#A9C7E8] text-white",
        relationship: "Papá",
        status: "active",
      },
    ],
    birthDateLabel: "30 jun 2022",
    joinedLabel: "ene 2024",
  },
  {
    id: "8",
    firstName: "Olivia",
    lastName: "Vega",
    ageYears: 2,
    initial: "O",
    avatarColor: "bg-[#B9DEC4] text-[#3E8B62]",
    parents: [
      {
        id: "florencia-vega",
        name: "Florencia Vega",
        initial: "F",
        avatarColor: "bg-[#C9B6E8] text-white",
        relationship: "Mamá",
        status: "active",
      },
    ],
    birthDateLabel: "14 feb 2024",
    joinedLabel: "sep 2025",
  },
];

export function getChildById(id: string): Child | undefined {
  return children.find((child) => child.id === id);
}

export function formatParentsSummary(count: number): string {
  if (count === 0) {
    return "sin padres vinculados";
  }

  if (count === 1) {
    return "1 padre vinculado";
  }

  return `${count} padres vinculados`;
}

export function getParentStatusLabel(parent: LinkedParent): string {
  if (parent.status === "pending") {
    return "invitación enviada";
  }

  return parent.relationship === "Mamá" ? "activa" : "activo";
}
