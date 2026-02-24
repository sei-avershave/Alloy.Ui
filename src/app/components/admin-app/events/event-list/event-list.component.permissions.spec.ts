// Copyright 2024 Carnegie Mellon University. All Rights Reserved.
// Released under a MIT (SEI)-style license. See LICENSE.md in the project root for license information.

import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import { of, Subject } from 'rxjs';
import { AdminEventListComponent } from './event-list.component';
import { PermissionDataService } from 'src/app/data/permission/permission-data.service';
import { DialogService } from 'src/app/services/dialog/dialog.service';
import { ComnSettingsService } from '@cmusei/crucible-common';
import {
  EventService,
  Event as AlloyEvent,
  SystemPermission,
} from 'src/app/generated/alloy.api';

describe('AdminEventListComponent - Permissions', () => {
  let component: AdminEventListComponent;
  let fixture: ComponentFixture<AdminEventListComponent>;
  let mockPermissionDataService: jasmine.SpyObj<PermissionDataService>;
  let mockEventService: jasmine.SpyObj<EventService>;
  let mockDialogService: jasmine.SpyObj<DialogService>;
  let mockDialog: jasmine.SpyObj<MatDialog>;
  let mockSettingsService: jasmine.SpyObj<ComnSettingsService>;

  const mockEvent1: AlloyEvent = {
    id: 'event-1',
    name: 'Test Event 1',
    status: 'Active',
  } as AlloyEvent;

  const mockEvent2: AlloyEvent = {
    id: 'event-2',
    name: 'Test Event 2',
    status: 'Active',
  } as AlloyEvent;

  beforeEach(waitForAsync(() => {
    mockPermissionDataService = jasmine.createSpyObj('PermissionDataService', [
      'canEditEvent',
      'canManageEvent',
    ]);
    mockEventService = jasmine.createSpyObj('EventService', [
      'getEvents',
      'createEvent',
      'updateEvent',
      'deleteEvent',
      'endEvent',
    ]);
    mockDialogService = jasmine.createSpyObj('DialogService', ['confirm']);
    mockDialog = jasmine.createSpyObj('MatDialog', ['open']);
    mockSettingsService = jasmine.createSpyObj('ComnSettingsService', [], {
      settings: {
        AppTopBarHexColor: '#719F94',
        AppTopBarHexTextColor: '#FFFFFF',
      },
    });

    mockEventService.getEvents.and.returnValue(of([]) as any);

    TestBed.configureTestingModule({
      declarations: [AdminEventListComponent],
      providers: [
        { provide: PermissionDataService, useValue: mockPermissionDataService },
        { provide: EventService, useValue: mockEventService },
        { provide: DialogService, useValue: mockDialogService },
        { provide: MatDialog, useValue: mockDialog },
        { provide: ComnSettingsService, useValue: mockSettingsService },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminEventListComponent);
    component = fixture.componentInstance;
    component.refresh = new Subject<boolean>();
  });

  describe('canEdit', () => {
    it('should return true when user has EditEvents system permission', () => {
      mockPermissionDataService.canEditEvent.and.returnValue(true);

      const result = component.canEdit('event-1');

      expect(result).toBe(true);
      expect(mockPermissionDataService.canEditEvent).toHaveBeenCalledWith(
        'event-1'
      );
    });

    it('should return false when user does not have edit permission', () => {
      mockPermissionDataService.canEditEvent.and.returnValue(false);

      const result = component.canEdit('event-1');

      expect(result).toBe(false);
      expect(mockPermissionDataService.canEditEvent).toHaveBeenCalledWith(
        'event-1'
      );
    });

    it('should check permissions for different events separately', () => {
      mockPermissionDataService.canEditEvent.and.callFake((eventId: string) => {
        return eventId === 'event-1'; // Only has permission for event-1
      });

      const canEditEvent1 = component.canEdit('event-1');
      const canEditEvent2 = component.canEdit('event-2');

      expect(canEditEvent1).toBe(true);
      expect(canEditEvent2).toBe(false);
    });
  });

  describe('canManage', () => {
    it('should return true when user has ManageEvents system permission', () => {
      mockPermissionDataService.canManageEvent.and.returnValue(true);

      const result = component.canManage('event-1');

      expect(result).toBe(true);
      expect(mockPermissionDataService.canManageEvent).toHaveBeenCalledWith(
        'event-1'
      );
    });

    it('should return false when user does not have manage permission', () => {
      mockPermissionDataService.canManageEvent.and.returnValue(false);

      const result = component.canManage('event-1');

      expect(result).toBe(false);
      expect(mockPermissionDataService.canManageEvent).toHaveBeenCalledWith(
        'event-1'
      );
    });

    it('should check manage permissions for different events separately', () => {
      mockPermissionDataService.canManageEvent.and.callFake(
        (eventId: string) => {
          return eventId === 'event-2'; // Only has permission for event-2
        }
      );

      const canManageEvent1 = component.canManage('event-1');
      const canManageEvent2 = component.canManage('event-2');

      expect(canManageEvent1).toBe(false);
      expect(canManageEvent2).toBe(true);
    });
  });

  describe('editEvent', () => {
    it('should pass canEdit permission to edit dialog', () => {
      const mockDialogRef = {
        componentInstance: {
          editComplete: of({ action: 'cancel' }),
        },
        close: jasmine.createSpy('close'),
      };
      mockDialog.open.and.returnValue(mockDialogRef as any);
      mockPermissionDataService.canEditEvent.and.returnValue(true);
      mockPermissionDataService.canManageEvent.and.returnValue(false);

      component.editEvent(mockEvent1);

      expect(mockDialog.open).toHaveBeenCalledWith(
        jasmine.any(Function),
        jasmine.objectContaining({
          data: jasmine.objectContaining({
            canEdit: true,
            canManage: false,
          }),
        })
      );
    });

    it('should pass canManage permission to edit dialog', () => {
      const mockDialogRef = {
        componentInstance: {
          editComplete: of({ action: 'cancel' }),
        },
        close: jasmine.createSpy('close'),
      };
      mockDialog.open.and.returnValue(mockDialogRef as any);
      mockPermissionDataService.canEditEvent.and.returnValue(false);
      mockPermissionDataService.canManageEvent.and.returnValue(true);

      component.editEvent(mockEvent1);

      expect(mockDialog.open).toHaveBeenCalledWith(
        jasmine.any(Function),
        jasmine.objectContaining({
          data: jasmine.objectContaining({
            canEdit: false,
            canManage: true,
          }),
        })
      );
    });

    it('should pass both permissions when user has full access', () => {
      const mockDialogRef = {
        componentInstance: {
          editComplete: of({ action: 'cancel' }),
        },
        close: jasmine.createSpy('close'),
      };
      mockDialog.open.and.returnValue(mockDialogRef as any);
      mockPermissionDataService.canEditEvent.and.returnValue(true);
      mockPermissionDataService.canManageEvent.and.returnValue(true);

      component.editEvent(mockEvent1);

      expect(mockDialog.open).toHaveBeenCalledWith(
        jasmine.any(Function),
        jasmine.objectContaining({
          data: jasmine.objectContaining({
            canEdit: true,
            canManage: true,
          }),
        })
      );
    });
  });

  describe('eventSelected', () => {
    it('should emit event when user can edit', () => {
      spyOn(component.itemSelected, 'emit');
      mockPermissionDataService.canEditEvent.and.returnValue(true);

      component.eventSelected(mockEvent1);

      expect(component.itemSelected.emit).toHaveBeenCalledWith(mockEvent1);
    });

    it('should not emit event when user cannot edit', () => {
      spyOn(component.itemSelected, 'emit');
      mockPermissionDataService.canEditEvent.and.returnValue(false);

      component.eventSelected(mockEvent1);

      expect(component.itemSelected.emit).not.toHaveBeenCalled();
    });
  });

  describe('Permission Scenarios', () => {
    it('should allow editing but not managing for event with EditEvent permission only', () => {
      mockPermissionDataService.canEditEvent.and.returnValue(true);
      mockPermissionDataService.canManageEvent.and.returnValue(false);

      expect(component.canEdit('event-1')).toBe(true);
      expect(component.canManage('event-1')).toBe(false);
    });

    it('should allow managing (which includes editing) for event with ManageEvent permission', () => {
      mockPermissionDataService.canEditEvent.and.returnValue(false);
      mockPermissionDataService.canManageEvent.and.returnValue(true);

      expect(component.canManage('event-1')).toBe(true);
    });

    it('should handle view-only access correctly', () => {
      mockPermissionDataService.canEditEvent.and.returnValue(false);
      mockPermissionDataService.canManageEvent.and.returnValue(false);
      spyOn(component.itemSelected, 'emit');

      component.eventSelected(mockEvent1);

      expect(component.canEdit('event-1')).toBe(false);
      expect(component.canManage('event-1')).toBe(false);
      expect(component.itemSelected.emit).not.toHaveBeenCalled();
    });
  });
});
