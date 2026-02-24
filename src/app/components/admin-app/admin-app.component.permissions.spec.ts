// Copyright 2024 Carnegie Mellon University. All Rights Reserved.
// Released under a MIT (SEI)-style license. See LICENSE.md in the project root for license information.

import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { AdminAppComponent } from './admin-app.component';
import { PermissionDataService } from 'src/app/data/permission/permission-data.service';
import { UserDataService } from 'src/app/data/user/user-data.service';
import { SignalRService } from 'src/app/shared/signalr/signalr.service';
import { ComnAuthService, ComnSettingsService } from '@cmusei/crucible-common';
import { Title } from '@angular/platform-browser';
import { RouterQuery } from '@datorama/akita-ng-router-store';
import { CurrentUserQuery } from 'src/app/data/user/user.query';
import { SystemPermission } from 'src/app/generated/alloy.api';

describe('AdminAppComponent - Permissions', () => {
  let component: AdminAppComponent;
  let fixture: ComponentFixture<AdminAppComponent>;
  let mockPermissionDataService: jasmine.SpyObj<PermissionDataService>;
  let mockUserDataService: jasmine.SpyObj<UserDataService>;
  let mockSignalRService: jasmine.SpyObj<SignalRService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockRouterQuery: jasmine.SpyObj<RouterQuery>;
  let mockAuthService: jasmine.SpyObj<ComnAuthService>;
  let mockSettingsService: jasmine.SpyObj<ComnSettingsService>;
  let mockTitleService: jasmine.SpyObj<Title>;
  let mockCurrentUserQuery: jasmine.SpyObj<CurrentUserQuery>;

  beforeEach(waitForAsync(() => {
    mockPermissionDataService = jasmine.createSpyObj('PermissionDataService', [
      'load',
      'canCreateEventTemplates',
      'canCreateEvents',
    ]);
    mockUserDataService = jasmine.createSpyObj('UserDataService', ['setCurrentUser']);
    mockSignalRService = jasmine.createSpyObj('SignalRService', [
      'startConnection',
      'joinAdmin',
      'leaveAdmin',
    ]);
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);
    mockRouterQuery = jasmine.createSpyObj('RouterQuery', ['selectQueryParams']);
    mockAuthService = jasmine.createSpyObj('ComnAuthService', ['logout']);
    mockSettingsService = jasmine.createSpyObj('ComnSettingsService', [], {
      settings: {
        AppTopBarHexColor: '#719F94',
        AppTopBarHexTextColor: '#FFFFFF',
        AppTopBarText: 'Alloy',
        AppTitle: 'Alloy',
      },
    });
    mockTitleService = jasmine.createSpyObj('Title', ['setTitle']);
    mockCurrentUserQuery = jasmine.createSpyObj('CurrentUserQuery', ['select'], {
      userTheme$: of(null),
    });

    mockCurrentUserQuery.select.and.returnValue(
      of({ id: 'user-1', name: 'Test User' } as any)
    );
    mockRouterQuery.selectQueryParams.and.returnValue(of(null));
    mockSignalRService.startConnection.and.returnValue(Promise.resolve());

    TestBed.configureTestingModule({
      declarations: [AdminAppComponent],
      providers: [
        { provide: PermissionDataService, useValue: mockPermissionDataService },
        { provide: UserDataService, useValue: mockUserDataService },
        { provide: SignalRService, useValue: mockSignalRService },
        { provide: Router, useValue: mockRouter },
        { provide: RouterQuery, useValue: mockRouterQuery },
        { provide: ComnAuthService, useValue: mockAuthService },
        { provide: ComnSettingsService, useValue: mockSettingsService },
        { provide: Title, useValue: mockTitleService },
        { provide: CurrentUserQuery, useValue: mockCurrentUserQuery },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminAppComponent);
    component = fixture.componentInstance;
  });

  describe('canCreateEventTemplates', () => {
    it('should return true when user has CreateEventTemplates permission', (done) => {
      mockPermissionDataService.load.and.returnValue(
        of([SystemPermission.CreateEventTemplates])
      );
      mockPermissionDataService.canCreateEventTemplates.and.returnValue(true);

      fixture.detectChanges();

      setTimeout(() => {
        expect(component.canCreateEventTemplates()).toBe(true);
        done();
      }, 100);
    });

    it('should return false when user does not have CreateEventTemplates permission', (done) => {
      mockPermissionDataService.load.and.returnValue(of([]));
      mockPermissionDataService.canCreateEventTemplates.and.returnValue(false);

      fixture.detectChanges();

      setTimeout(() => {
        expect(component.canCreateEventTemplates()).toBe(false);
        done();
      }, 100);
    });

    it('should return true when user has ManageEventTemplates permission', (done) => {
      mockPermissionDataService.load.and.returnValue(
        of([SystemPermission.ManageEventTemplates])
      );
      mockPermissionDataService.canCreateEventTemplates.and.returnValue(true);

      fixture.detectChanges();

      setTimeout(() => {
        expect(component.canCreateEventTemplates()).toBe(true);
        done();
      }, 100);
    });
  });

  describe('canCreateEvents', () => {
    it('should return true when user has CreateEvents permission', (done) => {
      mockPermissionDataService.load.and.returnValue(of([SystemPermission.CreateEvents]));
      mockPermissionDataService.canCreateEvents.and.returnValue(true);

      fixture.detectChanges();

      setTimeout(() => {
        expect(component.canCreateEvents()).toBe(true);
        done();
      }, 100);
    });

    it('should return false when user does not have CreateEvents permission', (done) => {
      mockPermissionDataService.load.and.returnValue(of([]));
      mockPermissionDataService.canCreateEvents.and.returnValue(false);

      fixture.detectChanges();

      setTimeout(() => {
        expect(component.canCreateEvents()).toBe(false);
        done();
      }, 100);
    });

    it('should return true when user has ManageEvents permission', (done) => {
      mockPermissionDataService.load.and.returnValue(of([SystemPermission.ManageEvents]));
      mockPermissionDataService.canCreateEvents.and.returnValue(true);

      fixture.detectChanges();

      setTimeout(() => {
        expect(component.canCreateEvents()).toBe(true);
        done();
      }, 100);
    });
  });

  describe('Permissions Loading', () => {
    it('should load permissions on init', (done) => {
      mockPermissionDataService.load.and.returnValue(
        of([SystemPermission.ViewUsers, SystemPermission.ManageGroups])
      );

      // Set permissions property on the service
      Object.defineProperty(mockPermissionDataService, 'permissions', {
        get: () => [SystemPermission.ViewUsers, SystemPermission.ManageGroups],
      });

      fixture.detectChanges();

      setTimeout(() => {
        expect(mockPermissionDataService.load).toHaveBeenCalled();
        expect(component.permissions.length).toBe(2);
        expect(component.permissions).toContain(SystemPermission.ViewUsers);
        expect(component.permissions).toContain(SystemPermission.ManageGroups);
        done();
      }, 100);
    });

    it('should store empty permissions when user has no permissions', (done) => {
      mockPermissionDataService.load.and.returnValue(of([]));

      Object.defineProperty(mockPermissionDataService, 'permissions', {
        get: () => [],
      });

      fixture.detectChanges();

      setTimeout(() => {
        expect(component.permissions.length).toBe(0);
        done();
      }, 100);
    });
  });

  describe('Multiple Permissions', () => {
    it('should handle user with multiple create permissions', (done) => {
      mockPermissionDataService.load.and.returnValue(
        of([SystemPermission.CreateEvents, SystemPermission.CreateEventTemplates])
      );
      mockPermissionDataService.canCreateEvents.and.returnValue(true);
      mockPermissionDataService.canCreateEventTemplates.and.returnValue(true);

      fixture.detectChanges();

      setTimeout(() => {
        expect(component.canCreateEvents()).toBe(true);
        expect(component.canCreateEventTemplates()).toBe(true);
        done();
      }, 100);
    });

    it('should handle user with view-only permissions', (done) => {
      mockPermissionDataService.load.and.returnValue(
        of([SystemPermission.ViewEvents, SystemPermission.ViewEventTemplates])
      );
      mockPermissionDataService.canCreateEvents.and.returnValue(false);
      mockPermissionDataService.canCreateEventTemplates.and.returnValue(false);

      fixture.detectChanges();

      setTimeout(() => {
        expect(component.canCreateEvents()).toBe(false);
        expect(component.canCreateEventTemplates()).toBe(false);
        done();
      }, 100);
    });
  });
});
