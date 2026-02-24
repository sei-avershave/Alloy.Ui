// Copyright 2024 Carnegie Mellon University. All Rights Reserved.
// Released under a MIT (SEI)-style license. See LICENSE.md in the project root for license information.

import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import { of } from 'rxjs';
import { AdminGroupsComponent } from './admin-groups.component';
import { PermissionDataService } from 'src/app/data/permission/permission-data.service';
import { GroupDataService } from 'src/app/data/group/group-data.service';
import { UserDataService } from 'src/app/data/user/user-data.service';
import { SystemPermission, Group } from 'src/app/generated/alloy.api';

describe('AdminGroupsComponent - Permissions', () => {
  let component: AdminGroupsComponent;
  let fixture: ComponentFixture<AdminGroupsComponent>;
  let mockPermissionDataService: jasmine.SpyObj<PermissionDataService>;
  let mockGroupDataService: jasmine.SpyObj<GroupDataService>;
  let mockUserDataService: jasmine.SpyObj<UserDataService>;
  let mockDialog: jasmine.SpyObj<MatDialog>;

  const mockGroup: Group = {
    id: 'group-1',
    name: 'Test Group',
  } as Group;

  beforeEach(waitForAsync(() => {
    mockPermissionDataService = jasmine.createSpyObj('PermissionDataService', [
      'hasPermission',
    ]);
    mockGroupDataService = jasmine.createSpyObj(
      'GroupDataService',
      ['load', 'create', 'edit', 'delete'],
      {
        groups$: of([mockGroup]),
      }
    );
    mockUserDataService = jasmine.createSpyObj('UserDataService', ['load']);
    mockDialog = jasmine.createSpyObj('MatDialog', ['open']);

    mockGroupDataService.load.and.returnValue(of([mockGroup]));
    mockUserDataService.load.and.returnValue(of([]));
    mockGroupDataService.create.and.returnValue(of(mockGroup));
    mockGroupDataService.edit.and.returnValue(of(mockGroup));
    mockGroupDataService.delete.and.returnValue(of(void 0));

    TestBed.configureTestingModule({
      declarations: [AdminGroupsComponent],
      providers: [
        { provide: PermissionDataService, useValue: mockPermissionDataService },
        { provide: GroupDataService, useValue: mockGroupDataService },
        { provide: UserDataService, useValue: mockUserDataService },
        { provide: MatDialog, useValue: mockDialog },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminGroupsComponent);
    component = fixture.componentInstance;
  });

  describe('canEdit (ManageGroups Permission)', () => {
    it('should be true when user has ManageGroups permission', () => {
      mockPermissionDataService.hasPermission.and.returnValue(true);

      fixture.detectChanges();

      expect(component.canEdit).toBe(true);
      expect(mockPermissionDataService.hasPermission).toHaveBeenCalledWith(
        SystemPermission.ManageGroups
      );
    });

    it('should be false when user does not have ManageGroups permission', () => {
      mockPermissionDataService.hasPermission.and.returnValue(false);

      fixture.detectChanges();

      expect(component.canEdit).toBe(false);
      expect(mockPermissionDataService.hasPermission).toHaveBeenCalledWith(
        SystemPermission.ManageGroups
      );
    });
  });

  describe('Group Management Operations', () => {
    beforeEach(() => {
      const mockDialogRef = {
        afterClosed: () => of({ wasCancelled: false, nameValue: 'New Group' }),
        componentInstance: {},
      };
      mockDialog.open.and.returnValue(mockDialogRef as any);
    });

    it('should allow creating groups when user has ManageGroups permission', (done) => {
      mockPermissionDataService.hasPermission.and.returnValue(true);

      fixture.detectChanges();

      component.createGroup();

      setTimeout(() => {
        expect(mockGroupDataService.create).toHaveBeenCalledWith({ name: 'New Group' });
        done();
      }, 100);
    });

    it('should allow updating groups when user has ManageGroups permission', (done) => {
      mockPermissionDataService.hasPermission.and.returnValue(true);

      fixture.detectChanges();

      component.updateGroup(mockGroup);

      setTimeout(() => {
        expect(mockGroupDataService.edit).toHaveBeenCalledWith({
          id: mockGroup.id,
          name: 'New Group',
        });
        done();
      }, 100);
    });

    it('should allow deleting groups when user has ManageGroups permission', (done) => {
      mockPermissionDataService.hasPermission.and.returnValue(true);
      const mockDeleteDialogRef = {
        afterClosed: () => of({ wasCancelled: false }),
        componentInstance: {},
      };
      mockDialog.open.and.returnValue(mockDeleteDialogRef as any);

      fixture.detectChanges();

      component.deleteGroup(mockGroup);

      setTimeout(() => {
        expect(mockGroupDataService.delete).toHaveBeenCalledWith(mockGroup.id);
        done();
      }, 100);
    });
  });

  describe('Permission Scenarios', () => {
    it('should deny all operations when user only has ViewGroups permission', () => {
      mockPermissionDataService.hasPermission.and.callFake((permission: SystemPermission) => {
        return permission === SystemPermission.ViewGroups;
      });

      fixture.detectChanges();

      expect(component.canEdit).toBe(false);
    });

    it('should allow operations when user has ManageGroups permission', () => {
      mockPermissionDataService.hasPermission.and.callFake((permission: SystemPermission) => {
        return permission === SystemPermission.ManageGroups;
      });

      fixture.detectChanges();

      expect(component.canEdit).toBe(true);
    });

    it('should deny operations when user has no group-related permissions', () => {
      mockPermissionDataService.hasPermission.and.returnValue(false);

      fixture.detectChanges();

      expect(component.canEdit).toBe(false);
    });
  });
});
