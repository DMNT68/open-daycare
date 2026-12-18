export type BadgeTone = "alert" | "action";

export type ChildBadge = {
  label: string;
  tone: BadgeTone;
};

export type ParentStatus = "active" | "pending";

export type ParentRelationship = "Mamá" | "Papá" | "Tutor/a";

export const PARENT_RELATIONSHIPS = [
  "Mamá",
  "Papá",
  "Tutor/a",
] as const satisfies readonly ParentRelationship[];

export type LinkedParent = {
  id: string;
  name: string;
  initial: string;
  avatarColor: string;
  relationship: ParentRelationship;
  status: ParentStatus;
  email?: string;
};

export type LinkParentInput = {
  name: string;
  email: string;
  relationship: ParentRelationship;
};

export const ROOMS = ["Sala Soles", "Sala Lunas", "Sala Estrellas"] as const;

export type Room = (typeof ROOMS)[number];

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
  room: string;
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
    room: "Sala Soles",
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
    room: "Sala Soles",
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
    room: "Sala Soles",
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
    room: "Sala Soles",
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
    room: "Sala Soles",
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
    room: "Sala Soles",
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
    room: "Sala Soles",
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
    room: "Sala Soles",
  },
];

const SPANISH_MONTHS_SHORT = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
] as const;

export const AVATAR_COLORS = [
  "bg-[#A9D9E8] text-[#1F7A93]",
  "bg-[#F4B8CC] text-[#C44A7A]",
  "bg-[#B9DEC4] text-[#3E8B62]",
  "bg-[#F4DC8E] text-[#9A7B1E]",
  "bg-[#C9B6E8] text-[#7B5FC0]",
] as const;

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

export function parseBirthDate(value: string): Date | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) {
    return null;
  }

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900) {
    return null;
  }

  const date = new Date(year, month - 1, day);
  const isRealDate =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;

  if (!isRealDate) {
    return null;
  }

  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (date > todayStart) {
    return null;
  }

  return date;
}

export function formatBirthDateLabel(date: Date): string {
  const day = date.getDate();
  const month = SPANISH_MONTHS_SHORT[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatJoinedLabel(date: Date): string {
  const month = SPANISH_MONTHS_SHORT[date.getMonth()];
  const year = date.getFullYear();
  return `${month} ${year}`;
}

export function calculateAgeYears(
  birthDate: Date,
  referenceDate: Date = new Date(),
): number {
  let age = referenceDate.getFullYear() - birthDate.getFullYear();
  const monthDifference = referenceDate.getMonth() - birthDate.getMonth();
  const hasNotHadBirthday =
    monthDifference < 0 ||
    (monthDifference === 0 && referenceDate.getDate() < birthDate.getDate());

  if (hasNotHadBirthday) {
    age -= 1;
  }

  return Math.max(0, age);
}

export function parseAllergyTags(value: string): string[] {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);
}

export function getNextChildId(existingChildren: Child[]): string {
  const maxId = existingChildren.reduce((currentMax, child) => {
    const numericId = Number(child.id);
    if (Number.isNaN(numericId)) {
      return currentMax;
    }
    return Math.max(currentMax, numericId);
  }, 0);

  return String(maxId + 1);
}

export type CreateChildInput = {
  fullName: string;
  birthDate: string;
  room: Room;
  allergies: string;
  medicalNotes: string;
};

export function createChildRecord(
  input: CreateChildInput,
  existingChildren: Child[],
  referenceDate: Date = new Date(),
): Child {
  const trimmedFullName = input.fullName.trim();
  const nameParts = trimmedFullName.split(/\s+/).filter(Boolean);
  const firstName = nameParts[0] ?? trimmedFullName;
  const lastName = nameParts.slice(1).join(" ");
  const initial = (firstName.charAt(0) || "?").toUpperCase();

  const parsedBirthDate = parseBirthDate(input.birthDate);
  if (!parsedBirthDate) {
    throw new Error("Invalid birth date");
  }

  const allergyTags = parseAllergyTags(input.allergies);
  const allergyNote = input.allergies.trim() || undefined;
  const medicalNotes = input.medicalNotes.trim();
  const combinedNote = [allergyNote, medicalNotes].filter(Boolean).join(" ");

  return {
    id: getNextChildId(existingChildren),
    firstName,
    lastName,
    ageYears: calculateAgeYears(parsedBirthDate, referenceDate),
    initial,
    avatarColor: AVATAR_COLORS[existingChildren.length % AVATAR_COLORS.length],
    badge:
      allergyTags.length > 0
        ? { label: allergyTags[0].toUpperCase(), tone: "alert" }
        : undefined,
    parents: [],
    birthDateLabel: formatBirthDateLabel(parsedBirthDate),
    joinedLabel: formatJoinedLabel(referenceDate),
    allergiesNote: combinedNote || undefined,
    room: input.room,
  };
}

export function addChildRecord(child: Child): void {
  children.push(child);
}

const PARENT_AVATAR_COLORS = [
  "bg-[#C9B6E8] text-white",
  "bg-[#A9C7E8] text-white",
  "bg-[#F4B8CC] text-white",
  "bg-[#B9DEC4] text-[#3E8B62]",
  "bg-[#F4DC8E] text-[#9A7B1E]",
] as const;

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function slugifyName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function getNextParentId(child: Child, parentName: string): string {
  const baseId = slugifyName(parentName) || "parent";
  const existingIds = new Set(child.parents.map((parent) => parent.id));

  if (!existingIds.has(baseId)) {
    return baseId;
  }

  let counter = 2;
  while (existingIds.has(`${baseId}-${counter}`)) {
    counter += 1;
  }

  return `${baseId}-${counter}`;
}

export function createLinkedParentRecord(
  input: LinkParentInput,
  child: Child,
): LinkedParent {
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();

  return {
    id: getNextParentId(child, trimmedName),
    name: trimmedName,
    initial: (trimmedName.charAt(0) || "?").toUpperCase(),
    avatarColor:
      PARENT_AVATAR_COLORS[child.parents.length % PARENT_AVATAR_COLORS.length],
    relationship: input.relationship,
    status: "pending",
    email: trimmedEmail,
  };
}

export function linkParentToChild(
  childId: string,
  input: LinkParentInput,
): LinkedParent | null {
  const child = getChildById(childId);
  if (!child) {
    return null;
  }

  const parent = createLinkedParentRecord(input, child);
  child.parents.push(parent);

  if (child.badge?.label === "VINCULAR" && child.parents.length > 0) {
    child.badge = undefined;
  }

  return parent;
}
