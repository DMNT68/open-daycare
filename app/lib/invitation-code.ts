import { randomInt } from "node:crypto";

const INVITATION_CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const INVITATION_CODE_LENGTH = 5;

export function generateInvitationCode(): string {
  let code = "";

  for (let index = 0; index < INVITATION_CODE_LENGTH; index += 1) {
    code += INVITATION_CODE_ALPHABET[randomInt(0, INVITATION_CODE_ALPHABET.length)];
  }

  return code;
}
