// Copyright 2024 Carnegie Mellon University. All Rights Reserved.
// Released under a MIT (SEI)-style license. See LICENSE.md in the project root for license information.

import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { PermissionDataService } from './permission-data.service';
import {
  SystemPermissionsService,
  EventPermissionsService,
  EventTemplatePermissionsService,
  SystemPermission,
  EventPermission,
  EventTemplatePermission,
  EventPermissionClaim,
  EventTemplatePermissionClaim,
} from 'src/app/generated/alloy.api';

describe('PermissionDataService', () => {
  let service: PermissionDataService;
  let mockSystemPermissionsService: jasmine.SpyObj<SystemPermissionsService>;
  let mockEventPermissionsService: jasmine.SpyObj<EventPermissionsService>;
  let mockEventTemplatePermissionsService: jasmine.SpyObj<EventTemplatePermissionsService>;

  beforeEach(() => {
    mockSystemPermissionsService = jasmine.createSpyObj(
      'SystemPermissionsService',
      ['getMySystemPermissions']
    );
    mockEventPermissionsService = jasmine.createSpyObj(
      'EventPermissionsService',
      ['getMyEventPermissions']
    );
    mockEventTemplatePermissionsService = jasmine.createSpyObj(
      'EventTemplatePermissionsService',
      ['getMyEventTemplatePermissions']
    );

    // Set default return values
    mockSystemPermissionsService.getMySystemPermissions.and.returnValue(of([]) as any);
    mockEventPermissionsService.getMyEventPermissions.and.returnValue(of([]) as any);
    mockEventTemplatePermissionsService.getMyEventTemplatePermissions.and.returnValue(
      of([]) as any
    );

    TestBed.configureTestingModule({
      providers: [
        PermissionDataService,
        {
          provide: SystemPermissionsService,
          useValue: mockSystemPermissionsService,
        },
        {
          provide: EventPermissionsService,
          useValue: mockEventPermissionsService,
        },
        {
          provide: EventTemplatePermissionsService,
          useValue: mockEventTemplatePermissionsService,
        },
      ],
    });

    service = TestBed.inject(PermissionDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('System Permissions Loading', () => {
    it('should load system permissions', (done) => {
      const mockPermissions: SystemPermission[] = [
        SystemPermission.ViewEventTemplates,
        SystemPermission.EditEvents,
      ];

      mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
        of(mockPermissions) as any
      );

      service.load().subscribe((permissions) => {
        expect(permissions).toEqual(mockPermissions);
        expect(service.permissions).toEqual(mockPermissions);
        done();
      });
    });
  });

  describe('canCreateEventTemplates', () => {
    it('should return true when user has CreateEventTemplates permission', (done) => {
      mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
        of([SystemPermission.CreateEventTemplates]) as any
      );

      service.load().subscribe(() => {
        expect(service.canCreateEventTemplates()).toBe(true);
        done();
      });
    });

    it('should return false when user does not have CreateEventTemplates permission', (done) => {
      mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
        of([SystemPermission.ViewEventTemplates]) as any
      );

      service.load().subscribe(() => {
        expect(service.canCreateEventTemplates()).toBe(false);
        done();
      });
    });
  });

  describe('canCreateEvents', () => {
    it('should return true when user has CreateEvents permission', (done) => {
      mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
        of([SystemPermission.CreateEvents]) as any
      );

      service.load().subscribe(() => {
        expect(service.canCreateEvents()).toBe(true);
        done();
      });
    });

    it('should return false when user does not have CreateEvents permission', (done) => {
      mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
        of([]) as any
      );

      service.load().subscribe(() => {
        expect(service.canCreateEvents()).toBe(false);
        done();
      });
    });
  });

  describe('canViewAdiminstration', () => {
    it('should return true when user has any View permission', (done) => {
      mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
        of([SystemPermission.ViewUsers]) as any
      );

      service.load().subscribe(() => {
        expect(service.canViewAdiminstration()).toBe(true);
        done();
      });
    });

    it('should return false when user has no View permissions', (done) => {
      mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
        of([SystemPermission.CreateEvents]) as any
      );

      service.load().subscribe(() => {
        expect(service.canViewAdiminstration()).toBe(false);
        done();
      });
    });
  });

  describe('canViewEventTemplateList', () => {
    it('should return true when user has permission ending with EventTemplates', (done) => {
      mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
        of([SystemPermission.ManageEventTemplates]) as any
      );

      service.load().subscribe(() => {
        expect(service.canViewEventTemplateList()).toBe(true);
        done();
      });
    });

    it('should return false when user has no EventTemplates permissions', (done) => {
      mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
        of([SystemPermission.ViewEvents]) as any
      );

      service.load().subscribe(() => {
        expect(service.canViewEventTemplateList()).toBe(false);
        done();
      });
    });
  });

  describe('canViewEventList', () => {
    it('should return true when user has permission ending with Events', (done) => {
      mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
        of([SystemPermission.EditEvents]) as any
      );

      service.load().subscribe(() => {
        expect(service.canViewEventList()).toBe(true);
        done();
      });
    });

    it('should return false when user has no Events permissions', (done) => {
      mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
        of([SystemPermission.ViewUsers]) as any
      );

      service.load().subscribe(() => {
        expect(service.canViewEventList()).toBe(false);
        done();
      });
    });
  });

  describe('hasPermission', () => {
    it('should return true when user has the specific permission', (done) => {
      mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
        of([SystemPermission.ManageUsers, SystemPermission.ViewGroups]) as any
      );

      service.load().subscribe(() => {
        expect(service.hasPermission(SystemPermission.ManageUsers)).toBe(true);
        done();
      });
    });

    it('should return false when user does not have the specific permission', (done) => {
      mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
        of([SystemPermission.ViewGroups]) as any
      );

      service.load().subscribe(() => {
        expect(service.hasPermission(SystemPermission.ManageUsers)).toBe(false);
        done();
      });
    });
  });

  describe('Event Permissions', () => {
    const eventId = 'event-123';

    beforeEach((done) => {
      mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
        of([]) as any
      );
      service.load().subscribe(() => done());
    });

    describe('canEditEvent', () => {
      it('should return true when user has system-level EditEvents permission', (done) => {
        mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
          of([SystemPermission.EditEvents]) as any
        );

        service.load().subscribe(() => {
          expect(service.canEditEvent(eventId)).toBe(true);
          done();
        });
      });

      it('should return true when user has event-specific EditEvent permission', (done) => {
        const mockEventPermissions: EventPermissionClaim[] = [
          {
            eventId: eventId,
            permissions: [EventPermission.EditEvent],
          },
        ];

        mockEventPermissionsService.getMyEventPermissions.and.returnValue(
          of(mockEventPermissions) as any
        );

        service.loadEventPermissions(eventId).subscribe(() => {
          expect(service.canEditEvent(eventId)).toBe(true);
          done();
        });
      });

      it('should return false when user has no edit permissions for the event', (done) => {
        const mockEventPermissions: EventPermissionClaim[] = [
          {
            eventId: eventId,
            permissions: [EventPermission.ViewEvent],
          },
        ];

        mockEventPermissionsService.getMyEventPermissions.and.returnValue(
          of(mockEventPermissions) as any
        );

        service.loadEventPermissions(eventId).subscribe(() => {
          expect(service.canEditEvent(eventId)).toBe(false);
          done();
        });
      });

      it('should return false when checking a different event', (done) => {
        const mockEventPermissions: EventPermissionClaim[] = [
          {
            eventId: 'different-event-id',
            permissions: [EventPermission.EditEvent],
          },
        ];

        mockEventPermissionsService.getMyEventPermissions.and.returnValue(
          of(mockEventPermissions) as any
        );

        service.loadEventPermissions('different-event-id').subscribe(() => {
          expect(service.canEditEvent(eventId)).toBe(false);
          done();
        });
      });
    });

    describe('canManageEvent', () => {
      it('should return true when user has system-level ManageEvents permission', (done) => {
        mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
          of([SystemPermission.ManageEvents]) as any
        );

        service.load().subscribe(() => {
          expect(service.canManageEvent(eventId)).toBe(true);
          done();
        });
      });

      it('should return true when user has event-specific ManageEvent permission', (done) => {
        const mockEventPermissions: EventPermissionClaim[] = [
          {
            eventId: eventId,
            permissions: [EventPermission.ManageEvent],
          },
        ];

        mockEventPermissionsService.getMyEventPermissions.and.returnValue(
          of(mockEventPermissions) as any
        );

        service.loadEventPermissions(eventId).subscribe(() => {
          expect(service.canManageEvent(eventId)).toBe(true);
          done();
        });
      });

      it('should return false when user has no manage permissions', (done) => {
        mockEventPermissionsService.getMyEventPermissions.and.returnValue(
          of([]) as any
        );

        service.loadEventPermissions(eventId).subscribe(() => {
          expect(service.canManageEvent(eventId)).toBe(false);
          done();
        });
      });
    });

    describe('canExecuteEvent', () => {
      it('should return true when user has system-level ExecuteEvents permission', (done) => {
        mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
          of([SystemPermission.ExecuteEvents]) as any
        );

        service.load().subscribe(() => {
          expect(service.canExecuteEvent(eventId)).toBe(true);
          done();
        });
      });

      it('should return true when user has event-specific ExecuteEvent permission', (done) => {
        const mockEventPermissions: EventPermissionClaim[] = [
          {
            eventId: eventId,
            permissions: [EventPermission.ExecuteEvent],
          },
        ];

        mockEventPermissionsService.getMyEventPermissions.and.returnValue(
          of(mockEventPermissions) as any
        );

        service.loadEventPermissions(eventId).subscribe(() => {
          expect(service.canExecuteEvent(eventId)).toBe(true);
          done();
        });
      });
    });
  });

  describe('Event Template Permissions', () => {
    const templateId = 'template-456';

    beforeEach((done) => {
      mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
        of([]) as any
      );
      service.load().subscribe(() => done());
    });

    describe('canEditEventTemplate', () => {
      it('should return true when user has system-level EditEventTemplates permission', (done) => {
        mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
          of([SystemPermission.EditEventTemplates]) as any
        );

        service.load().subscribe(() => {
          expect(service.canEditEventTemplate(templateId)).toBe(true);
          done();
        });
      });

      it('should return true when user has template-specific EditEventTemplate permission', (done) => {
        const mockTemplatePermissions: EventTemplatePermissionClaim[] = [
          {
            eventTemplateId: templateId,
            permissions: [EventTemplatePermission.EditEventTemplate],
          },
        ];

        mockEventTemplatePermissionsService.getMyEventTemplatePermissions.and.returnValue(
          of(mockTemplatePermissions) as any
        );

        service.loadEventTemplatePermissions(templateId).subscribe(() => {
          expect(service.canEditEventTemplate(templateId)).toBe(true);
          done();
        });
      });

      it('should return false when user has no edit permissions for the template', (done) => {
        const mockTemplatePermissions: EventTemplatePermissionClaim[] = [
          {
            eventTemplateId: templateId,
            permissions: [EventTemplatePermission.ViewEventTemplate],
          },
        ];

        mockEventTemplatePermissionsService.getMyEventTemplatePermissions.and.returnValue(
          of(mockTemplatePermissions) as any
        );

        service.loadEventTemplatePermissions(templateId).subscribe(() => {
          expect(service.canEditEventTemplate(templateId)).toBe(false);
          done();
        });
      });
    });

    describe('canManageEventTemplate', () => {
      it('should return true when user has system-level ManageEventTemplates permission', (done) => {
        mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
          of([SystemPermission.ManageEventTemplates]) as any
        );

        service.load().subscribe(() => {
          expect(service.canManageEventTemplate(templateId)).toBe(true);
          done();
        });
      });

      it('should return true when user has template-specific ManageEventTemplate permission', (done) => {
        const mockTemplatePermissions: EventTemplatePermissionClaim[] = [
          {
            eventTemplateId: templateId,
            permissions: [EventTemplatePermission.ManageEventTemplate],
          },
        ];

        mockEventTemplatePermissionsService.getMyEventTemplatePermissions.and.returnValue(
          of(mockTemplatePermissions) as any
        );

        service.loadEventTemplatePermissions(templateId).subscribe(() => {
          expect(service.canManageEventTemplate(templateId)).toBe(true);
          done();
        });
      });

      it('should return false when user has no manage permissions', (done) => {
        mockEventTemplatePermissionsService.getMyEventTemplatePermissions.and.returnValue(
          of([]) as any
        );

        service.loadEventTemplatePermissions(templateId).subscribe(() => {
          expect(service.canManageEventTemplate(templateId)).toBe(false);
          done();
        });
      });
    });
  });

  describe('Permission Hierarchy', () => {
    const eventId = 'event-789';
    const templateId = 'template-789';

    it('system-level EditEvents should override event-specific permissions', (done) => {
      mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
        of([SystemPermission.EditEvents]) as any
      );

      const mockEventPermissions: EventPermissionClaim[] = [
        {
          eventId: eventId,
          permissions: [], // No event-specific permissions
        },
      ];

      mockEventPermissionsService.getMyEventPermissions.and.returnValue(
        of(mockEventPermissions) as any
      );

      service.load().subscribe(() => {
        service.loadEventPermissions(eventId).subscribe(() => {
          expect(service.canEditEvent(eventId)).toBe(true);
          done();
        });
      });
    });

    it('system-level ManageEventTemplates should override template-specific permissions', (done) => {
      mockSystemPermissionsService.getMySystemPermissions.and.returnValue(
        of([SystemPermission.ManageEventTemplates]) as any
      );

      const mockTemplatePermissions: EventTemplatePermissionClaim[] = [
        {
          eventTemplateId: templateId,
          permissions: [], // No template-specific permissions
        },
      ];

      mockEventTemplatePermissionsService.getMyEventTemplatePermissions.and.returnValue(
        of(mockTemplatePermissions) as any
      );

      service.load().subscribe(() => {
        service.loadEventTemplatePermissions(templateId).subscribe(() => {
          expect(service.canManageEventTemplate(templateId)).toBe(true);
          done();
        });
      });
    });
  });
});
