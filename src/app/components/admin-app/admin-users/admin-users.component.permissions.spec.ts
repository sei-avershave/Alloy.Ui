// Copyright 2024 Carnegie Mellon University. All Rights Reserved.
// Released under a MIT (SEI)-style license. See LICENSE.md in the project root for license information.

import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { AdminUsersComponent } from './admin-users.component';
import { PermissionDataService } from 'src/app/data/permission/permission-data.service';
import { UserDataService } from 'src/app/data/user/user-data.service';
import { UserQuery } from 'src/app/data/user/user.query';
import { ComnSettingsService } from '@cmusei/crucible-common';
import { SystemPermission, User } from 'src/app/generated/alloy.api';

describe('AdminUsersComponent - Permissions', () => {
  let component: AdminUsersComponent;
  let fixture: ComponentFixture<AdminUsersComponent>;
  let mockPermissionDataService: jasmine.SpyObj<PermissionDataService>;
  let mockUserDataService: jasmine.SpyObj<UserDataService>;
  let mockUserQuery: jasmine.SpyObj<UserQuery>;
  let mockSettingsService: jasmine.SpyObj<ComnSettingsService>;

  beforeEach(waitForAsync(() => {
    mockPermissionDataService = jasmine.createSpyObj('PermissionDataService', [
      'hasPermission',
    ]);
    mockUserDataService = jasmine.createSpyObj('UserDataService', ['load', 'create', 'delete']);
    mockUserQuery = jasmine.createSpyObj('UserQuery', ['selectAll', 'selectLoading']);
    mockSettingsService = jasmine.createSpyObj('ComnSettingsService', [], {
      settings: {
        AppTopBarHexColor: '#719F94',
      },
    });

    mockUserQuery.selectAll.and.returnValue(of([]));
    mockUserQuery.selectLoading.and.returnValue(of(false));
    mockUserDataService.load.and.returnValue(of([]));

    TestBed.configureTestingModule({
      declarations: [AdminUsersComponent],
      providers: [
        { provide: PermissionDataService, useValue: mockPermissionDataService },
        { provide: UserDataService, useValue: mockUserDataService },
        { provide: UserQuery, useValue: mockUserQuery },
        { provide: ComnSettingsService, useValue: mockSettingsService },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminUsersComponent);
    component = fixture.componentInstance;
  });

  describe('canEdit (ManageUsers Permission)', () => {
    it('should be true when user has ManageUsers permission', () => {
      mockPermissionDataService.hasPermission.and.returnValue(true);

      fixture.detectChanges();

      expect(component.canEdit).toBe(true);
      expect(mockPermissionDataService.hasPermission).toHaveBeenCalledWith(
        SystemPermission.ManageUsers
      );
    });

    it('should be false when user does not have ManageUsers permission', () => {
      mockPermissionDataService.hasPermission.and.returnValue(false);

      fixture.detectChanges();

      expect(component.canEdit).toBe(false);
      expect(mockPermissionDataService.hasPermission).toHaveBeenCalledWith(
        SystemPermission.ManageUsers
      );
    });
  });

  describe('User Management Operations', () => {
    const mockUser: User = {
      id: 'user-1',
      name: 'Test User',
    } as User;

    it('should allow creating users when user has ManageUsers permission', () => {
      mockPermissionDataService.hasPermission.and.returnValue(true);
      mockUserDataService.create.and.returnValue(of(mockUser));

      fixture.detectChanges();

      component.create(mockUser);

      expect(mockUserDataService.create).toHaveBeenCalledWith(mockUser);
    });

    it('should allow deleting users when user has ManageUsers permission', () => {
      mockPermissionDataService.hasPermission.and.returnValue(true);
      mockUserDataService.delete.and.returnValue(of(void 0));

      fixture.detectChanges();

      component.deleteUser('user-1');

      expect(mockUserDataService.delete).toHaveBeenCalledWith('user-1');
    });

    it('should set canEdit to false when user only has ViewUsers permission', () => {
      mockPermissionDataService.hasPermission.and.callFake((permission: SystemPermission) => {
        return permission === SystemPermission.ViewUsers;
      });

      fixture.detectChanges();

      expect(component.canEdit).toBe(false);
    });
  });

  describe('Permission Hierarchy', () => {
    it('should grant access with ManageUsers permission', () => {
      mockPermissionDataService.hasPermission.and.returnValue(true);

      fixture.detectChanges();

      expect(component.canEdit).toBe(true);
    });

    it('should deny access without ManageUsers permission', () => {
      mockPermissionDataService.hasPermission.and.returnValue(false);

      fixture.detectChanges();

      expect(component.canEdit).toBe(false);
    });
  });
});
