New-Item -ItemType Directory -Force -Path src/app
New-Item -ItemType Directory -Force -Path src/assets
New-Item -ItemType Directory -Force -Path src/components/ui
New-Item -ItemType Directory -Force -Path src/components/layout
New-Item -ItemType Directory -Force -Path src/components/common
New-Item -ItemType Directory -Force -Path src/features/auth
New-Item -ItemType Directory -Force -Path src/features/requests
New-Item -ItemType Directory -Force -Path src/features/admin
New-Item -ItemType Directory -Force -Path src/pages/auth
New-Item -ItemType Directory -Force -Path src/pages/dashboard
New-Item -ItemType Directory -Force -Path src/pages/requests
New-Item -ItemType Directory -Force -Path src/pages/admin
New-Item -ItemType Directory -Force -Path src/services
New-Item -ItemType Directory -Force -Path src/store
New-Item -ItemType Directory -Force -Path src/hooks
New-Item -ItemType Directory -Force -Path src/utils
New-Item -ItemType Directory -Force -Path src/constants
New-Item -ItemType Directory -Force -Path src/styles

New-Item src/app/router.jsx -ItemType File -Force
New-Item src/app/providers.jsx -ItemType File -Force

New-Item src/pages/auth/Login.jsx -ItemType File -Force
New-Item src/pages/auth/Register.jsx -ItemType File -Force
New-Item src/pages/dashboard/Dashboard.jsx -ItemType File -Force

New-Item src/pages/requests/CreateRequest.jsx -ItemType File -Force
New-Item src/pages/requests/RequestDetails.jsx -ItemType File -Force
New-Item src/pages/requests/RequestsList.jsx -ItemType File -Force

New-Item src/pages/admin/AdminDashboard.jsx -ItemType File -Force
New-Item src/pages/admin/ManageRequests.jsx -ItemType File -Force

New-Item src/services/api.js -ItemType File -Force
New-Item src/services/auth.service.js -ItemType File -Force
New-Item src/services/request.service.js -ItemType File -Force

New-Item src/components/ui/Button.jsx -ItemType File -Force
New-Item src/components/ui/Input.jsx -ItemType File -Force
New-Item src/components/ui/Card.jsx -ItemType File -Force
New-Item src/components/ui/Badge.jsx -ItemType File -Force
New-Item src/components/ui/Table.jsx -ItemType File -Force
New-Item src/components/ui/Modal.jsx -ItemType File -Force

New-Item src/components/layout/Navbar.jsx -ItemType File -Force
New-Item src/components/layout/Sidebar.jsx -ItemType File -Force
New-Item src/components/layout/DashboardLayout.jsx -ItemType File -Force

Write-Host "✅ Structure created successfully!"