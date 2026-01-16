// Domain event types for internal communication

export type DomainEventType =
  | "user.created"
  | "user.updated"
  | "team.created"
  | "team.updated"
  | "team.member.added"
  | "team.member.removed"
  | "repository.synced"
  | "commit.recorded"
  | "velocity.calculated"
  | "digest.scheduled"
  | "digest.sent";

export interface DomainEvent {
  type: DomainEventType;
  payload: Record<string, unknown>;
  timestamp: Date;
}

export type EventHandler<T extends DomainEvent = DomainEvent> = (
  event: T
) => Promise<void> | void;
