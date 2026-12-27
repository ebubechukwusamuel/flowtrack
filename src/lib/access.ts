import { prisma } from "./db"

/** True when every listed user shares at least one organisation with userId. */
export async function areTeammates(userId: string, otherIds: string[]) {
  const mine = await prisma.organizationMember.findMany({ where: { userId }, select: { organizationId: true } })
  const ids = [...new Set(otherIds)]
  const found = await prisma.organizationMember.findMany({
    where: { userId: { in: ids }, organizationId: { in: mine.map((m) => m.organizationId) } },
    select: { userId: true },
    distinct: ["userId"],
  })
  return found.length === ids.length
}

export async function isChatMember(userId: string, chatId: string) {
  return !!(await prisma.chatParticipant.findUnique({ where: { chatId_userId: { chatId, userId } } }))
}

/** A call is only visible to the two people on it. */
export async function isOnCall(userId: string, callId: string) {
  return !!(await prisma.call.findFirst({
    where: { id: callId, OR: [{ callerId: userId }, { receiverId: userId }] },
    select: { id: true },
  }))
}
