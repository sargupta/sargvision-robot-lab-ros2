#!/bin/bash
# ROS 2 Workspace Setup Script for Maître D' Robot
# This script initializes a ROS 2 workspace and installs the waiter robot package

set -e  # Exit on error

echo "========================================="
echo "Maître D' ROS 2 Workspace Setup"
echo "========================================="

# Check if ROS 2 is installed
if [ -z "$ROS_DISTRO" ]; then
    echo "ERROR: ROS 2 not sourced. Please run:"
    echo "  source /opt/ros/<distro>/setup.bash"
    echo "Supported distros: humble, iron, jazzy"
    exit 1
fi

echo "✓ ROS 2 $ROS_DISTRO detected"

# Create workspace structure
WORKSPACE_NAME="maitre_d_ws"
SRC_DIR="$WORKSPACE_NAME/src"
PACKAGE_NAME="waiter_robot"

echo "Creating workspace: $WORKSPACE_NAME..."
mkdir -p "$SRC_DIR/$PACKAGE_NAME"

# Create package.xml
cat > "$SRC_DIR/$PACKAGE_NAME/package.xml" << 'EOF'
<?xml version="1.0"?>
<?xml-model href="http://download.ros.org/schema/package_format3.xsd" schematypens="http://www.w3.org/2001/XMLSchema"?>
<package format="3">
  <name>waiter_robot</name>
  <version>1.0.0</version>
  <description>Maître D' autonomous waiter robot for ROS 2</description>
  <maintainer email="user@example.com">SargVision Robot Lab</maintainer>
  <license>MIT</license>

  <buildtool_depend>ament_cmake</buildtool_depend>

  <exec_depend>robot_state_publisher</exec_depend>
  <exec_depend>joint_state_publisher</exec_depend>
  <exec_depend>rviz2</exec_depend>
  <exec_depend>gazebo_ros</exec_depend>
  <exec_depend>xacro</exec_depend>

  <export>
    <build_type>ament_cmake</build_type>
  </export>
</package>
EOF

# Create CMakeLists.txt
cat > "$SRC_DIR/$PACKAGE_NAME/CMakeLists.txt" << 'EOF'
cmake_minimum_required(VERSION 3.8)
project(waiter_robot)

if(CMAKE_COMPILER_IS_GNUCXX OR CMAKE_CXX_COMPILER_ID MATCHES "Clang")
  add_compile_options(-Wall -Wextra -Wpedantic)
endif()

find_package(ament_cmake REQUIRED)

# Install launch files
install(DIRECTORY
  launch
  urdf
  DESTINATION share/${PROJECT_NAME}
)

ament_package()
EOF

# Create directory structure
mkdir -p "$SRC_DIR/$PACKAGE_NAME/urdf"
mkdir -p "$SRC_DIR/$PACKAGE_NAME/launch"

# Copy URDF/Xacro file
if [ -f "waiter.xacro" ]; then
    cp waiter.xacro "$SRC_DIR/$PACKAGE_NAME/urdf/"
    echo "✓ Copied waiter.xacro to workspace"
else
    echo "⚠ waiter.xacro not found in current directory"
fi

# Copy launch file
if [ -f "spawn_robot.launch.py" ]; then
    cp spawn_robot.launch.py "$SRC_DIR/$PACKAGE_NAME/launch/"
    echo "✓ Copied launch file to workspace"
else
    echo "⚠ spawn_robot.launch.py not found in current directory"
fi

# Build workspace
echo ""
echo "Building workspace..."
cd "$WORKSPACE_NAME"
colcon build --symlink-install

# Create source script
cat > "../source_workspace.sh" << 'EOF'
#!/bin/bash
source install/setup.bash
echo "Maître D' workspace sourced!"
echo "Available commands:"
echo "  ros2 launch waiter_robot spawn_robot.launch.py"
echo "  rviz2"
EOF

chmod +x "../source_workspace.sh"

echo ""
echo "========================================="
echo "✓ Workspace setup complete!"
echo "========================================="
echo ""
echo "Next steps:"
echo "1. cd $WORKSPACE_NAME"
echo "2. source install/setup.bash"
echo "3. ros2 launch waiter_robot spawn_robot.launch.py"
echo ""
echo "Or run: source source_workspace.sh"
