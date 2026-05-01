import { TicketRepository } from './ticket.repository';
import { UserRepository } from './user.repository';
import { NotificationRepository } from './notification.repository';
import { CommentRepository } from './comment.repository';
import { SlaEscalationRepository } from './sla-escalation.repository';
import { ClassRepository } from './class.repository';
import { TemplateRepository } from './template.repository';
import { EndorsementRepository } from './endorsement.repository';

// Repository Container — Singleton pattern
class RepositoryContainer {
  private static instance: RepositoryContainer;

  public readonly tickets: TicketRepository;
  public readonly users: UserRepository;
  public readonly notifications: NotificationRepository;
  public readonly comments: CommentRepository;
  public readonly slaEscalations: SlaEscalationRepository;
  public readonly classes: ClassRepository;
  public readonly templates: TemplateRepository;
  public readonly endorsements: EndorsementRepository;

  private constructor() {
    this.tickets = new TicketRepository();
    this.users = new UserRepository();
    this.notifications = new NotificationRepository();
    this.comments = new CommentRepository();
    this.slaEscalations = new SlaEscalationRepository();
    this.classes = new ClassRepository();
    this.templates = new TemplateRepository();
    this.endorsements = new EndorsementRepository();
  }

  public static getInstance(): RepositoryContainer {
    if (!RepositoryContainer.instance) {
      RepositoryContainer.instance = new RepositoryContainer();
    }
    return RepositoryContainer.instance;
  }
}

export const repositories = RepositoryContainer.getInstance();
export * from './interfaces';
