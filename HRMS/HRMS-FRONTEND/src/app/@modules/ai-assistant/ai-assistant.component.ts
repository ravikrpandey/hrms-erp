import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

interface AssistantQuickLink {
  title: string;
  description: string;
  route: string;
  category: string;
}

interface ChatMessage {
  sender: 'assistant' | 'user';
  text: string;
  links?: AssistantQuickLink[];
}

@Component({
  selector: 'app-ai-assistant',
  templateUrl: './ai-assistant.component.html',
  styleUrls: ['./ai-assistant.component.scss']
})
export class AiAssistantComponent implements OnInit {
  query: string = '';
  loginUser: any = {};
  messages: ChatMessage[] = [];

  quickLinks: AssistantQuickLink[] = [
    { title: 'Process Salary', description: 'Run monthly payroll and view Pending / HOLD / PROCESSED records', route: '/master/payroll/process-salary', category: 'Payroll' },
    { title: 'Leave Reports', description: 'View employee leave balances and leave report by type', route: '/master/reports/leave-reports/leave-reports', category: 'Reports' },
    { title: 'Ticket List & Help Desk', description: 'Raise a ticket in ESS My Tickets or manage allocated tickets', route: '/master/ess/my-tickets', category: 'Support' },
    { title: 'Document Management System', description: 'Upload, search, preview, and download company/employee documents', route: '/master/document-management-system/document-management', category: 'Documents' },
    { title: 'Assign Comp Off', description: 'Assign comp-off work credits or apply comp-off leave', route: '/master/comp-off/assign-comp-off', category: 'Attendance' },
    { title: 'Asset Allotment', description: 'Allocate and track company assets assigned to employees', route: '/master/asset-management/asset-allotment-component', category: 'Assets' },
    { title: 'Advance Booking', description: 'Review approved travel requests eligible for advance disbursement', route: '/master/finance/advance-booking', category: 'Finance' },
    { title: 'Project Tasks', description: 'Create tasks, assign project members, and track milestones', route: '/master/project-management/tasks', category: 'Projects' }
  ];

  prompts: string[] = [
    'How do I process monthly salary?',
    'How do I raise or close a support ticket?',
    'Where can I book travel advance?',
    'How do I assign Comp Off or upload documents?'
  ];

  constructor(private router: Router) {}

  ngOnInit(): void {
    try {
      this.loginUser = JSON.parse(localStorage.getItem('signInUser') || '{}');
    } catch {
      this.loginUser = {};
    }
    const name = this.loginUser?.first_name || 'there';
    this.messages = [
      {
        sender: 'assistant',
        text: `Hi ${name}, I am your HRMS AI Assistant. Ask a workflow question or pick any quick shortcut below to jump directly to a module.`,
        links: this.quickLinks.slice(0, 4)
      }
    ];
  }

  ask(input?: string): void {
    const text = (input ?? this.query).trim();
    if (!text) return;
    this.messages.push({ sender: 'user', text });
    if (!input) this.query = '';

    const q = text.toLowerCase();
    const matched = this.quickLinks.filter(l =>
      l.title.toLowerCase().includes(q) ||
      l.category.toLowerCase().includes(q) ||
      l.description.toLowerCase().includes(q)
    );

    let reply = 'Here are the relevant HRMS modules and steps for your request:';
    let links = matched;

    if (q.includes('salary') || q.includes('payroll') || q.includes('payslip') || q.includes('process')) {
      reply = 'Monthly Payroll workflow: 1) Configure Payroll Cycle & Employee Salary Template -> 2) Run Generate Attendance for the target month -> 3) Open Process Salary (Pending), select employees, and click Process -> 4) Approve under Salary Approval.';
      links = [this.quickLinks[0]];
    } else if (q.includes('ticket') || q.includes('help') || q.includes('issue')) {
      reply = 'To create a new ticket, go to Employee Self Service -> My Tickets -> Create My Ticket. To assign/close an open ticket, use Ticket Management -> Ticket List (Open button) or My Tickets -> Allocated Tickets.';
      links = [this.quickLinks[2]];
    } else if (q.includes('advance') || q.includes('travel') || q.includes('finance') || q.includes('booking')) {
      reply = 'Travel Advance Booking lists approved Travel Requests where advance payout was opted in. Open Finance & Accounting -> Advance Booking and click Book Advance to view eligible approved requests.';
      links = [this.quickLinks[6]];
    } else if (q.includes('comp') || q.includes('document') || q.includes('asset')) {
      reply = 'You can jump directly to Document Management System, Assign Comp Off, or Asset Allotment using the shortcuts below.';
      links = [this.quickLinks[3], this.quickLinks[4], this.quickLinks[5]];
    } else if (links.length === 0) {
      links = this.quickLinks.slice(0, 4);
    }

    this.messages.push({ sender: 'assistant', text: reply, links });
  }

  navigate(route: string): void {
    this.router.navigateByUrl(route);
  }
}
