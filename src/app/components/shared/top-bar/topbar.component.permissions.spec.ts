// Copyright 2024 Carnegie Mellon University. All Rights Reserved.
// Released under a MIT (SEI)-style license. See LICENSE.md in the project root for license information.

import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { TopbarComponent } from './topbar.component';
import { PermissionDataService } from 'src/app/data/permission/permission-data.service';
import { ComnAuthService, ComnAuthQuery, ComnSettingsService } from '@cmusei/crucible-common';
import { CurrentUserQuery } from 'src/app/data/user/user.query';
import { SystemPermission } from 'src/app/generated/alloy.api';

describe('TopbarComponent - Permissions', () => {
  let component: TopbarComponent;
  let fixture: ComponentFixture<TopbarComponent>;
  let mockPermissionDataService: jasmine.SpyObj<PermissionDataService>;
  let mockAuthService: jasmine.SpyObj<ComnAuthService>;
  let mockCurrentUserQuery: jasmine.SpyObj<CurrentUserQuery>;
  let mockAuthQuery: jasmine.SpyObj<ComnAuthQuery>;
  let mockSettingsService: jasmine.SpyObj<ComnSettingsService>;

  beforeEach(waitForAsync(() => {
    mockPermissionDataService = jasmine.createSpyObj('PermissionDataService', [
      'load',
      'canViewAdiminstration',
    ]);
    mockAuthService = jasmine.createSpyObj('ComnAuthService', ['logout']);
    mockCurrentUserQuery = jasmine.createSpyObj('CurrentUserQuery', ['select']);
    mockAuthQuery = jasmine.createSpyObj('ComnAuthQuery', [], {
      userTheme$: of(null),
    });
    mockSettingsService = jasmine.createSpyObj('ComnSettingsService', [], {
      settings: {
        AppTopBarHexColor: '#719F94',
        AppTopBarHexTextColor: '#FFFFFF',
      },
    });

    mockCurrentUserQuery.select.and.returnValue(
      of({ id: 'user-1', name: 'Test User' } as any)
    );

    TestBed.configureTestingModule({
      declarations: [TopbarComponent],
      providers: [
        { provide: PermissionDataService, useValue: mockPermissionDataService },
        { provide: ComnAuthService, useValue: mockAuthService },
        { provide: CurrentUserQuery, useValue: mockCurrentUserQuery },
        { provide: ComnAuthQuery, useValue: mockAuthQuery },
        { provide: ComnSettingsService, useValue: mockSettingsService },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TopbarComponent);
    component = fixture.componentInstance;
  });

  describe('Admin Link Visibility', () => {
    it('should show admin link when user can view administration', (done) => {
      mockPermissionDataService.load.and.returnValue(of([SystemPermission.ViewUsers]));
      mockPermissionDataService.canViewAdiminstration.and.returnValue(true);

      fixture.detectChanges();

      setTimeout(() => {
        expect(component.canViewAdmin).toBe(true);
        expect(mockPermissionDataService.load).toHaveBeenCalled();
        expect(mockPermissionDataService.canViewAdiminstration).toHaveBeenCalled();
        done();
      }, 100);
    });

    it('should hide admin link when user cannot view administration', (done) => {
      mockPermissionDataService.load.and.returnValue(of([]));
      mockPermissionDataService.canViewAdiminstration.and.returnValue(false);

      fixture.detectChanges();

      setTimeout(() => {
        expect(component.canViewAdmin).toBe(false);
        expect(mockPermissionDataService.load).toHaveBeenCalled();
        expect(mockPermissionDataService.canViewAdiminstration).toHaveBeenCalled();
        done();
      }, 100);
    });

    it('should show admin link when user has ViewEventTemplates permission', (done) => {
      mockPermissionDataService.load.and.returnValue(
        of([SystemPermission.ViewEventTemplates])
      );
      mockPermissionDataService.canViewAdiminstration.and.returnValue(true);

      fixture.detectChanges();

      setTimeout(() => {
        expect(component.canViewAdmin).toBe(true);
        done();
      }, 100);
    });

    it('should show admin link when user has ViewEvents permission', (done) => {
      mockPermissionDataService.load.and.returnValue(of([SystemPermission.ViewEvents]));
      mockPermissionDataService.canViewAdiminstration.and.returnValue(true);

      fixture.detectChanges();

      setTimeout(() => {
        expect(component.canViewAdmin).toBe(true);
        done();
      }, 100);
    });

    it('should show admin link when user has ViewGroups permission', (done) => {
      mockPermissionDataService.load.and.returnValue(of([SystemPermission.ViewGroups]));
      mockPermissionDataService.canViewAdiminstration.and.returnValue(true);

      fixture.detectChanges();

      setTimeout(() => {
        expect(component.canViewAdmin).toBe(true);
        done();
      }, 100);
    });

    it('should show admin link when user has ViewRoles permission', (done) => {
      mockPermissionDataService.load.and.returnValue(of([SystemPermission.ViewRoles]));
      mockPermissionDataService.canViewAdiminstration.and.returnValue(true);

      fixture.detectChanges();

      setTimeout(() => {
        expect(component.canViewAdmin).toBe(true);
        done();
      }, 100);
    });

    it('should hide admin link when user has only CreateEvents permission', (done) => {
      mockPermissionDataService.load.and.returnValue(of([SystemPermission.CreateEvents]));
      mockPermissionDataService.canViewAdiminstration.and.returnValue(false);

      fixture.detectChanges();

      setTimeout(() => {
        expect(component.canViewAdmin).toBe(false);
        done();
      }, 100);
    });
  });
});
