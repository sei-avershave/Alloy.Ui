// Copyright 2024 Carnegie Mellon University. All Rights Reserved.
// Released under a MIT (SEI)-style license. See LICENSE.md in the project root for license information.

import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { SimpleChange } from '@angular/core';
import { of } from 'rxjs';
import { EventTemplateMembershipsComponent } from './event-template-memberships.component';
import { PermissionDataService } from 'src/app/data/permission/permission-data.service';
import { EventTemplateQuery } from 'src/app/data/event-template/event-template.query';
import { EventTemplateMembershipDataService } from 'src/app/data/event-template/event-template-membership-data.service';
import { EventTemplateRoleDataService } from 'src/app/data/event-template/event-template-role-data.service';
import { UserDataService } from 'src/app/data/user/user-data.service';
import { UserQuery } from 'src/app/data/user/user.query';
import { GroupDataService } from 'src/app/data/group/group-data.service';
import { EventTemplate } from 'src/app/generated/alloy.api';

describe('EventTemplateMembershipsComponent - Permissions', () => {
  let component: EventTemplateMembershipsComponent;
  let fixture: ComponentFixture<EventTemplateMembershipsComponent>;
  let mockPermissionDataService: jasmine.SpyObj<PermissionDataService>;
  let mockEventTemplateQuery: jasmine.SpyObj<EventTemplateQuery>;
  let mockEventTemplateMembershipDataService: jasmine.SpyObj<EventTemplateMembershipDataService>;
  let mockEventTemplateRoleDataService: jasmine.SpyObj<EventTemplateRoleDataService>;
  let mockUserDataService: jasmine.SpyObj<UserDataService>;
  let mockUserQuery: jasmine.SpyObj<UserQuery>;
  let mockGroupDataService: jasmine.SpyObj<GroupDataService>;

  const mockTemplate: EventTemplate = {
    id: 'template-1',
    name: 'Test Template',
  } as EventTemplate;

  beforeEach(waitForAsync(() => {
    mockPermissionDataService = jasmine.createSpyObj('PermissionDataService', [
      'canEditEventTemplate',
    ]);
    mockEventTemplateQuery = jasmine.createSpyObj('EventTemplateQuery', [
      'selectEntity',
    ]);
    mockEventTemplateMembershipDataService = jasmine.createSpyObj(
      'EventTemplateMembershipDataService',
      [
        'loadMemberships',
        'createMembership',
        'editMembership',
        'deleteMembership',
      ],
      {
        eventTemplateMemberships$: of([]),
      }
    );
    mockEventTemplateRoleDataService = jasmine.createSpyObj(
      'EventTemplateRoleDataService',
      ['loadRoles'],
      {
        eventTemplateRoles$: of([]),
      }
    );
    mockUserDataService = jasmine.createSpyObj('UserDataService', ['load']);
    mockUserQuery = jasmine.createSpyObj('UserQuery', ['selectAll']);
    mockGroupDataService = jasmine.createSpyObj('GroupDataService', ['load'], {
      groups$: of([]),
    });

    mockEventTemplateQuery.selectEntity.and.returnValue(of(mockTemplate));
    mockEventTemplateMembershipDataService.loadMemberships.and.returnValue(
      of([])
    );
    mockEventTemplateRoleDataService.loadRoles.and.returnValue(of([]));
    mockUserDataService.load.and.returnValue(of([]));
    mockUserQuery.selectAll.and.returnValue(of([]));
    mockGroupDataService.load.and.returnValue(of([]));

    TestBed.configureTestingModule({
      declarations: [EventTemplateMembershipsComponent],
      providers: [
        { provide: PermissionDataService, useValue: mockPermissionDataService },
        { provide: EventTemplateQuery, useValue: mockEventTemplateQuery },
        {
          provide: EventTemplateMembershipDataService,
          useValue: mockEventTemplateMembershipDataService,
        },
        {
          provide: EventTemplateRoleDataService,
          useValue: mockEventTemplateRoleDataService,
        },
        { provide: UserDataService, useValue: mockUserDataService },
        { provide: UserQuery, useValue: mockUserQuery },
        { provide: GroupDataService, useValue: mockGroupDataService },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EventTemplateMembershipsComponent);
    component = fixture.componentInstance;
    component.eventTemplateId = 'template-1';
  });

  describe('canEdit Permission Check', () => {
    it('should set canEdit to true when user can edit the template', (done) => {
      mockPermissionDataService.canEditEventTemplate.and.returnValue(true);

      component.ngOnChanges({
        eventTemplateId: new SimpleChange(null, 'template-1', true),
      });

      setTimeout(() => {
        expect(component.canEdit).toBe(true);
        expect(
          mockPermissionDataService.canEditEventTemplate
        ).toHaveBeenCalledWith('template-1');
        done();
      }, 100);
    });

    it('should set canEdit to false when user cannot edit the template', (done) => {
      mockPermissionDataService.canEditEventTemplate.and.returnValue(false);

      component.ngOnChanges({
        eventTemplateId: new SimpleChange(null, 'template-1', true),
      });

      setTimeout(() => {
        expect(component.canEdit).toBe(false);
        expect(
          mockPermissionDataService.canEditEventTemplate
        ).toHaveBeenCalledWith('template-1');
        done();
      }, 100);
    });
  });

  describe('Permission-Based Access Control', () => {
    it('should allow viewing memberships regardless of edit permission', (done) => {
      mockPermissionDataService.canEditEventTemplate.and.returnValue(false);

      fixture.detectChanges();

      setTimeout(() => {
        expect(
          mockEventTemplateMembershipDataService.loadMemberships
        ).toHaveBeenCalledWith('template-1');
        done();
      }, 100);
    });

    it('should check edit permission for specific template on changes', (done) => {
      mockPermissionDataService.canEditEventTemplate.and.returnValue(true);

      component.ngOnChanges({
        eventTemplateId: new SimpleChange('old-id', 'template-1', false),
      });

      setTimeout(() => {
        expect(
          mockPermissionDataService.canEditEventTemplate
        ).toHaveBeenCalledWith('template-1');
        expect(component.canEdit).toBe(true);
        done();
      }, 100);
    });
  });

  describe('Different Template IDs', () => {
    it('should check permissions for the correct template when ID changes', (done) => {
      const template2: EventTemplate = {
        id: 'template-2',
        name: 'Test Template 2',
      } as EventTemplate;

      mockEventTemplateQuery.selectEntity.and.callFake((id: any) => {
        return id === 'template-2' ? of(template2) : of(mockTemplate);
      });

      mockPermissionDataService.canEditEventTemplate.and.callFake(
        (id: string) => {
          return id === 'template-2'; // Only has permission for template-2
        }
      );

      component.eventTemplateId = 'template-2';
      component.ngOnChanges({
        eventTemplateId: new SimpleChange('template-1', 'template-2', false),
      });

      setTimeout(() => {
        expect(
          mockPermissionDataService.canEditEventTemplate
        ).toHaveBeenCalledWith('template-2');
        expect(component.canEdit).toBe(true);
        done();
      }, 100);
    });
  });

  describe('System vs Entity-Specific Permissions', () => {
    it('should allow edit with system-level EditEventTemplates permission', (done) => {
      // System-level permission grants access to all templates
      mockPermissionDataService.canEditEventTemplate.and.returnValue(true);

      component.ngOnChanges({
        eventTemplateId: new SimpleChange(null, 'template-1', true),
      });

      setTimeout(() => {
        expect(component.canEdit).toBe(true);
        done();
      }, 100);
    });

    it('should allow edit with template-specific EditEventTemplate permission', (done) => {
      // Template-specific permission grants access only to this template
      mockPermissionDataService.canEditEventTemplate.and.returnValue(true);

      component.ngOnChanges({
        eventTemplateId: new SimpleChange(null, 'template-1', true),
      });

      setTimeout(() => {
        expect(component.canEdit).toBe(true);
        done();
      }, 100);
    });

    it('should deny edit without any edit permissions', (done) => {
      mockPermissionDataService.canEditEventTemplate.and.returnValue(false);

      component.ngOnChanges({
        eventTemplateId: new SimpleChange(null, 'template-1', true),
      });

      setTimeout(() => {
        expect(component.canEdit).toBe(false);
        done();
      }, 100);
    });
  });
});
