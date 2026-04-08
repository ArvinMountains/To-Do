<template>
  <div class="app">
    <header class="header">
      <h1>极简待办</h1>
      <div class="header-actions">
        <button @click="activeView = 'tasks'" :class="{ active: activeView === 'tasks' }">任务</button>
        <button @click="activeView = 'calendar'" :class="{ active: activeView === 'calendar' }">日历</button>
        <button @click="showSettings = !showSettings">设置</button>
      </div>
    </header>
    
    <div class="container">
      <!-- 侧边栏 - 项目管理 -->
      <aside class="sidebar">
        <div class="sidebar-header">
          <h2>项目</h2>
          <button @click="showAddProject = true" class="add-button">+</button>
        </div>
        
        <ul class="project-list">
          <!-- 总任务项目 -->
          <li 
            class="project-item" 
            :class="{ active: selectedProject === 'all' }"
            @click="selectProject('all')"
          >
            <span class="project-color" :style="{ backgroundColor: '#7986cb' }"></span>
            <span class="project-name">总任务</span>
            <span class="project-count">{{ getProjectTaskCount('all') }}</span>
          </li>
          
          <!-- 收件箱默认项目 -->
          <li 
            class="project-item" 
            :class="{ active: selectedProject === 'inbox' }"
            @click="selectProject('inbox')"
          >
            <span class="project-color" :style="{ backgroundColor: getProjectColor('inbox') }"></span>
            <span class="project-name">收件箱</span>
            <span class="project-count">{{ getProjectTaskCount('inbox') }}</span>
          </li>
          
          <!-- 其他项目 -->
          <li 
            v-for="project in projects" 
            :key="project.id"
            class="project-item"
            :class="{ active: selectedProject === project.id }"
            @click="selectProject(project.id)"
          >
            <span class="project-color" :style="{ backgroundColor: project.color }"></span>
            <span class="project-name">{{ project.name }}</span>
            <span class="project-count">{{ getProjectTaskCount(project.id) }}</span>
            <div class="project-actions">
              <button @click.stop="editProject(project)" class="action-button">✏️</button>
              <button @click.stop="deleteProject(project.id)" class="action-button">🗑️</button>
            </div>
          </li>
        </ul>
      </aside>
      
      <!-- 主内容区 -->
      <main class="main-content">
        <!-- 任务视图 -->
        <div v-if="activeView === 'tasks'" class="tasks-view">
          <div class="tasks-header">
            <h2>{{ getProjectName(selectedProject) }}</h2>
            <div class="tasks-actions">
              <button @click="toggleCompletedTasks">
                {{ showCompleted ? '隐藏已完成' : '显示已完成' }}
              </button>
            </div>
          </div>
          
          <!-- 任务输入框 -->
          <div class="task-input-container">
            <input 
              v-model="newTaskTitle" 
              @keyup.enter="addTask" 
              placeholder="输入新任务..." 
              class="task-input"
            />
            <button @click="addTask" class="add-task-button">添加</button>
          </div>
          
          <!-- 任务列表 -->
          <div class="task-list">
            <!-- 未完成任务 -->
            <div class="task-section">
              <h3>未完成</h3>
              <div 
                v-for="task in getFilteredTasks().filter(t => t.status === 'todo')" 
                :key="task.id"
                class="task-item"
                :class="`priority-${task.priority}`"
              >
                <div class="task-content">
                  <button 
                    @click="toggleTaskStatus(task.id)" 
                    class="status-icon status-todo"
                  ></button>
                  <div class="task-info">
                    <div class="task-title">
                      <span :class="{ 'task-completed': task.status === 'completed' }">
                        {{ task.title }}
                      </span>
                      <span v-if="isOverdue(task)" class="task-overdue">已逾期</span>
                    </div>
                    <div class="task-meta">
                      <select 
                        class="task-priority-select"
                        v-model="task.priority"
                        @change="saveData"
                      >
                        <option value="1">优先级: 1 (低)</option>
                        <option value="2">优先级: 2</option>
                        <option value="3">优先级: 3 (中)</option>
                        <option value="4">优先级: 4</option>
                        <option value="5">优先级: 5 (高)</option>
                      </select>
                      <input 
                        type="date"
                        class="task-due-date-input"
                        v-model="task.dueDate"
                        @change="saveData"
                      />
                      <input 
                        type="time"
                        class="task-due-time-input"
                        v-model="task.dueTime"
                        @change="saveData"
                      />
                    </div>
                  </div>
                </div>
                <div class="task-actions">
                  <button @click="editTask(task)" class="action-button">✏️</button>
                  <button @click="deleteTask(task.id)" class="action-button">🗑️</button>
                </div>
              </div>
            </div>
            
            <!-- 完成中任务 -->
            <div class="task-section">
              <h3>完成中</h3>
              <div 
                v-for="task in getFilteredTasks().filter(t => t.status === 'in-progress')" 
                :key="task.id"
                class="task-item"
                :class="`priority-${task.priority}`"
              >
                <div class="task-content">
                  <button 
                    @click="toggleTaskStatus(task.id)" 
                    class="status-icon status-in-progress"
                  ></button>
                  <div class="task-info">
                    <div class="task-title">
                      <span :class="{ 'task-completed': task.status === 'completed' }">
                        {{ task.title }}
                      </span>
                      <span v-if="isOverdue(task)" class="task-overdue">已逾期</span>
                    </div>
                    <div class="task-meta">
                      <select 
                        class="task-priority-select"
                        v-model="task.priority"
                        @change="saveData"
                      >
                        <option value="1">优先级: 1 (低)</option>
                        <option value="2">优先级: 2</option>
                        <option value="3">优先级: 3 (中)</option>
                        <option value="4">优先级: 4</option>
                        <option value="5">优先级: 5 (高)</option>
                      </select>
                      <input 
                        type="date"
                        class="task-due-date-input"
                        v-model="task.dueDate"
                        @change="saveData"
                      />
                      <input 
                        type="time"
                        class="task-due-time-input"
                        v-model="task.dueTime"
                        @change="saveData"
                      />
                    </div>
                  </div>
                </div>
                <div class="task-actions">
                  <button @click="editTask(task)" class="action-button">✏️</button>
                  <button @click="deleteTask(task.id)" class="action-button">🗑️</button>
                </div>
              </div>
            </div>
            
            <!-- 已完成任务 -->
            <div v-if="showCompleted" class="task-section">
              <h3>已完成</h3>
              <div 
                v-for="task in getFilteredTasks().filter(t => t.status === 'completed')" 
                :key="task.id"
                class="task-item"
                :class="`priority-${task.priority}`"
              >
                <div class="task-content">
                  <button 
                    @click="toggleTaskStatus(task.id)" 
                    class="status-icon status-completed"
                  >✓</button>
                  <div class="task-info">
                    <div class="task-title">
                      <span :class="{ 'task-completed': task.status === 'completed' }">
                        {{ task.title }}
                      </span>
                    </div>
                    <div class="task-meta">
                      <select 
                        class="task-priority-select"
                        v-model="task.priority"
                        @change="saveData"
                      >
                        <option value="1">优先级: 1 (低)</option>
                        <option value="2">优先级: 2</option>
                        <option value="3">优先级: 3 (中)</option>
                        <option value="4">优先级: 4</option>
                        <option value="5">优先级: 5 (高)</option>
                      </select>
                      <input 
                        type="date"
                        class="task-due-date-input"
                        v-model="task.dueDate"
                        @change="saveData"
                      />
                      <input 
                        type="time"
                        class="task-due-time-input"
                        v-model="task.dueTime"
                        @change="saveData"
                      />
                    </div>
                  </div>
                </div>
                <div class="task-actions">
                  <button @click="editTask(task)" class="action-button">✏️</button>
                  <button @click="deleteTask(task.id)" class="action-button">🗑️</button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 日历视图 -->
        <div v-else-if="activeView === 'calendar'" class="calendar-view">
          <div class="calendar-header">
            <button @click="prevMonth" class="nav-button">‹</button>
            <h2>{{ currentYearMonth }}</h2>
            <button @click="nextMonth" class="nav-button">›</button>
            <button @click="today" class="today-button">今日</button>
          </div>
          
          <div class="calendar-container">
            <!-- 月视图 -->
            <div v-if="calendarView === 'month'" class="month-view">
              <table class="calendar">
                <thead>
                  <tr>
                    <th>日</th>
                    <th>一</th>
                    <th>二</th>
                    <th>三</th>
                    <th>四</th>
                    <th>五</th>
                    <th>六</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="week in calendarWeeks" :key="week[0].date">
                    <td 
                      v-for="day in week" 
                      :key="day.date"
                      class="calendar-day"
                      :class="{
                        'today': isToday(day.date),
                        'has-tasks': day.tasks.length > 0
                      }"
                      @click="selectDate(day.date)"
                    >
                      <span class="day-number">{{ day.day }}</span>
                      <div v-if="day.tasks.length > 0" class="day-tasks-list">
                        <div 
                          v-for="(task, index) in day.tasks.slice(0, 3)" 
                          :key="index"
                          class="day-task-item"
                          :style="{ borderLeft: `3px solid ${getPriorityColor(task.priority)}` }"
                        >
                          <span class="day-task-title">{{ task.title }}</span>
                        </div>
                        <div v-if="day.tasks.length > 3" class="day-task-more">
                          +{{ day.tasks.length - 3 }} 更多
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <!-- 日视图 -->
            <div v-else-if="calendarView === 'day'" class="day-view">
              <h3>{{ selectedDateFormatted }}</h3>
              <div class="day-tasks">
                <div 
                  v-for="task in getTasksByDate(selectedDate)" 
                  :key="task.id"
                  class="task-item"
                  :class="`priority-${task.priority}`"
                >
                  <div class="task-content">
                    <button 
                      @click="toggleTaskStatus(task.id)" 
                      class="status-icon"
                      :class="`status-${task.status}`"
                    >{{ task.status === 'completed' ? '✓' : '' }}</button>
                    <div class="task-info">
                      <div class="task-title">
                        <span :class="{ 'task-completed': task.status === 'completed' }">
                          {{ task.title }}
                        </span>
                      </div>
                      <div class="task-meta">
                      <select 
                        class="task-priority-select"
                        v-model="task.priority"
                        @change="saveData"
                      >
                        <option value="1">优先级: 1 (低)</option>
                        <option value="2">优先级: 2</option>
                        <option value="3">优先级: 3 (中)</option>
                        <option value="4">优先级: 4</option>
                        <option value="5">优先级: 5 (高)</option>
                      </select>
                      <input 
                        type="date"
                        class="task-due-date-input"
                        v-model="task.dueDate"
                        @change="saveData"
                      />
                      <input 
                        type="time"
                        class="task-due-time-input"
                        v-model="task.dueTime"
                        @change="saveData"
                      />
                    </div>
                    </div>
                  </div>
                  <div class="task-actions">
                    <button @click="editTask(task)" class="action-button">✏️</button>
                    <button @click="deleteTask(task.id)" class="action-button">🗑️</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 视图切换 -->
          <div class="calendar-view-toggle">
            <button 
              @click="calendarView = 'month'" 
              :class="{ active: calendarView === 'month' }"
            >
              月视图
            </button>
            <button 
              @click="calendarView = 'day'" 
              :class="{ active: calendarView === 'day' }"
            >
              日视图
            </button>
          </div>
          
          <!-- 选中日期的任务列表 -->
          <div v-if="calendarView === 'month'" class="selected-date-tasks">
            <h3>{{ selectedDateFormatted }} 的任务</h3>
            <div class="day-tasks">
              <div 
                v-for="task in getTasksByDate(selectedDate)" 
                :key="task.id"
                class="task-item"
                :class="`priority-${task.priority}`"
              >
                <div class="task-content">
                  <button 
                    @click="toggleTaskStatus(task.id)" 
                    class="status-icon"
                    :class="`status-${task.status}`"
                  >{{ task.status === 'completed' ? '✓' : '' }}</button>
                  <div class="task-info">
                    <div class="task-title">
                      <span :class="{ 'task-completed': task.status === 'completed' }">
                        {{ task.title }}
                      </span>
                    </div>
                    <div class="task-meta">
                      <select 
                        class="task-priority-select"
                        v-model="task.priority"
                        @change="saveData"
                      >
                        <option value="1">优先级: 1 (低)</option>
                        <option value="2">优先级: 2</option>
                        <option value="3">优先级: 3 (中)</option>
                        <option value="4">优先级: 4</option>
                        <option value="5">优先级: 5 (高)</option>
                      </select>
                      <input 
                        type="date"
                        class="task-due-date-input"
                        v-model="task.dueDate"
                        @change="saveData"
                      />
                      <input 
                        type="time"
                        class="task-due-time-input"
                        v-model="task.dueTime"
                        @change="saveData"
                      />
                    </div>
                  </div>
                </div>
                <div class="task-actions">
                  <button @click="editTask(task)" class="action-button">✏️</button>
                  <button @click="deleteTask(task.id)" class="action-button">🗑️</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
    
    <!-- 添加项目弹窗 -->
    <div v-if="showAddProject" class="modal">
      <div class="modal-content">
        <h3>新建项目</h3>
        <input 
          v-model="newProjectName" 
          placeholder="项目名称" 
          class="project-input"
        />
        <div class="color-picker">
          <span>项目颜色:</span>
          <div class="color-options">
            <button 
              v-for="(color, index) in projectColors" 
              :key="index"
              class="color-option"
              :style="{ backgroundColor: color }"
              :class="{ active: selectedProjectColor === color }"
              @click="selectedProjectColor = color"
            ></button>
          </div>
        </div>
        <div class="modal-actions">
          <button @click="showAddProject = false">取消</button>
          <button @click="createProject" class="primary-button">创建</button>
        </div>
      </div>
    </div>
    
    <!-- 编辑项目弹窗 -->
    <div v-if="showEditProject" class="modal">
      <div class="modal-content">
        <h3>编辑项目</h3>
        <input 
          v-model="editingProject.name" 
          placeholder="项目名称" 
          class="project-input"
        />
        <div class="color-picker">
          <span>项目颜色:</span>
          <div class="color-options">
            <button 
              v-for="(color, index) in projectColors" 
              :key="index"
              class="color-option"
              :style="{ backgroundColor: color }"
              :class="{ active: editingProject.color === color }"
              @click="editingProject.color = color"
            ></button>
          </div>
        </div>
        <div class="modal-actions">
          <button @click="showEditProject = false">取消</button>
          <button @click="updateProject" class="primary-button">保存</button>
        </div>
      </div>
    </div>
    
    <!-- 编辑任务弹窗 -->
    <div v-if="showEditTask" class="modal">
      <div class="modal-content">
        <h3>编辑任务</h3>
        <input 
          v-model="editingTask.title" 
          placeholder="任务标题" 
          class="task-input"
        />
        <div class="task-form-group">
          <label>状态:</label>
          <select v-model="editingTask.status" class="task-select">
            <option value="todo">未完成</option>
            <option value="in-progress">完成中</option>
            <option value="completed">已完成</option>
          </select>
        </div>
        <div class="task-form-group">
          <label>优先级:</label>
          <select v-model="editingTask.priority" class="task-select">
            <option value="1">1 (低)</option>
            <option value="2">2</option>
            <option value="3">3 (中)</option>
            <option value="4">4</option>
            <option value="5">5 (高)</option>
          </select>
        </div>
        <div class="task-form-group">
          <label>截止日期:</label>
          <input 
            type="date" 
            v-model="editingTask.dueDate" 
            class="task-input"
          />
        </div>
        <div class="task-form-group">
          <label>截止时间:</label>
          <input 
            type="time" 
            v-model="editingTask.dueTime" 
            class="task-input"
          />
        </div>
        <div class="task-form-group">
          <label>所属项目:</label>
          <select v-model="editingTask.projectId" class="task-select">
            <option value="inbox">收件箱</option>
            <option v-for="project in projects" :key="project.id" :value="project.id">
              {{ project.name }}
            </option>
          </select>
        </div>
        <div class="modal-actions">
          <button @click="showEditTask = false">取消</button>
          <button @click="updateTask" class="primary-button">保存</button>
        </div>
      </div>
    </div>
    
    <!-- 设置弹窗 -->
    <div v-if="showSettings" class="modal">
      <div class="modal-content">
        <h3>设置</h3>
        <div class="settings-group">
          <label>默认项目:</label>
          <select v-model="defaultProject" class="settings-select">
            <option value="inbox">收件箱</option>
            <option v-for="project in projects" :key="project.id" :value="project.id">
              {{ project.name }}
            </option>
          </select>
        </div>
        <div class="settings-group">
          <label>已完成任务显示:</label>
          <select v-model="showCompleted" class="settings-select">
            <option value="true">显示</option>
            <option value="false">隐藏</option>
          </select>
        </div>
        <div class="settings-group">
          <button @click="backupData" class="backup-button">备份数据</button>
        </div>
        <div class="modal-actions">
          <button @click="showSettings = false">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue'

export default {
  name: 'App',
  setup() {
    // 状态管理
    const activeView = ref('tasks') // 'tasks' 或 'calendar'
    const selectedProject = ref('inbox')
    const showCompleted = ref(true)
    const showAddProject = ref(false)
    const showEditProject = ref(false)
    const showEditTask = ref(false)
    const showSettings = ref(false)
    
    // 项目相关
    const projects = ref([])
    const newProjectName = ref('')
    const selectedProjectColor = ref('#9e9e9e')
    const editingProject = ref({ id: '', name: '', color: '' })
    const defaultProject = ref('inbox')
    
    // 任务相关
    const tasks = ref([])
    const newTaskTitle = ref('')
    const editingTask = ref({ id: '', title: '', status: 'todo', priority: '3', dueDate: '', dueTime: '18:00', projectId: 'inbox' })
    
    // 日历相关
    const calendarView = ref('month') // 'month' 或 'day'
    const currentDate = ref(new Date())
    const selectedDate = ref(new Date().toISOString().split('T')[0])
    
    // 项目颜色选项
    const projectColors = [
      '#9e9e9e', // 灰色
      '#64b5f6', // 蓝色
      '#4db6ac', // 青色
      '#81c784', // 绿色
      '#ffb74d', // 橙色
      '#ba68c8', // 紫色
      '#ef5350', // 红色
      '#7986cb'  // 靛蓝色
    ]
    
    // 计算属性
    const currentYearMonth = computed(() => {
      return currentDate.value.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' })
    })
    
    const selectedDateFormatted = computed(() => {
      const date = new Date(selectedDate.value)
      return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })
    })
    
    const calendarWeeks = computed(() => {
      const year = currentDate.value.getFullYear()
      const month = currentDate.value.getMonth()
      const firstDay = new Date(year, month, 1)
      const lastDay = new Date(year, month + 1, 0)
      const startDate = new Date(firstDay)
      startDate.setDate(startDate.getDate() - firstDay.getDay())
      
      const weeks = []
      let currentWeek = []
      
      for (let i = 0; i < 42; i++) { // 6周 * 7天
        const date = new Date(startDate)
        date.setDate(startDate.getDate() + i)
        currentWeek.push({
          date: date.toISOString().split('T')[0],
          day: date.getDate(),
          tasks: getTasksByDate(date.toISOString().split('T')[0])
        })
        
        if (currentWeek.length === 7) {
          weeks.push([...currentWeek])
          currentWeek = []
        }
      }
      
      return weeks
    })
    
    // 方法
    const getProjectName = (projectId) => {
      if (projectId === 'all') return '总任务'
      if (projectId === 'inbox') return '收件箱'
      const project = projects.value.find(p => p.id === projectId)
      return project ? project.name : '未知项目'
    }
    
    const getProjectColor = (projectId) => {
      if (projectId === 'inbox') return '#9e9e9e'
      const project = projects.value.find(p => p.id === projectId)
      return project ? project.color : '#9e9e9e'
    }
    
    const getProjectTaskCount = (projectId) => {
      if (projectId === 'all') {
        return tasks.value.filter(t => t.status !== 'completed').length
      }
      const projectTasks = tasks.value.filter(t => t.projectId === projectId)
      const incompleteTasks = projectTasks.filter(t => t.status !== 'completed').length
      return incompleteTasks
    }
    
    const getFilteredTasks = () => {
      let filtered = selectedProject.value === 'all' 
        ? tasks.value 
        : tasks.value.filter(t => t.projectId === selectedProject.value)
      
      // 排序：未完成 > 完成中 > 已完成，同状态下按优先级降序，同优先级按截止日期升序
      filtered.sort((a, b) => {
        const statusOrder = { 'todo': 0, 'in-progress': 1, 'completed': 2 }
        if (statusOrder[a.status] !== statusOrder[b.status]) {
          return statusOrder[a.status] - statusOrder[b.status]
        }
        if (a.priority !== b.priority) {
          return parseInt(b.priority) - parseInt(a.priority)
        }
        if (a.dueDate && b.dueDate) {
          return new Date(a.dueDate) - new Date(b.dueDate)
        }
        return 0
      })
      
      return filtered
    }
    
    const getTasksByDate = (date) => {
      return tasks.value.filter(t => t.dueDate === date).sort((a, b) => {
        return parseInt(b.priority) - parseInt(a.priority)
      })
    }
    
    const getPriorityColor = (priority) => {
      const colors = {
        '1': '#e0e0e0',
        '2': '#bbdefb',
        '3': '#fff3e0',
        '4': '#ffcc80',
        '5': '#ffcdd2'
      }
      return colors[priority] || '#e0e0e0'
    }
    
    const isToday = (dateString) => {
      const today = new Date().toISOString().split('T')[0]
      return dateString === today
    }
    
    const isOverdue = (task) => {
      if (!task.dueDate || task.status === 'completed') return false
      const today = new Date().toISOString().split('T')[0]
      return task.dueDate < today
    }
    
    const formatDate = (dateString, timeString) => {
      if (!dateString) return '无'
      const date = new Date(dateString)
      const dateStr = date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
      return timeString ? `${dateStr} ${timeString}` : dateStr
    }
    
    const cyclePriority = (taskId) => {
      const task = tasks.value.find(t => t.id === taskId)
      if (task) {
        let newPriority = parseInt(task.priority) + 1
        if (newPriority > 5) newPriority = 1
        task.priority = newPriority.toString()
        saveData()
      }
    }
    
    const editTaskDueDate = (task) => {
      const newDate = prompt('请输入新的截止日期 (YYYY-MM-DD):', task.dueDate)
      if (newDate) {
        // 简单验证日期格式
        if (/^\d{4}-\d{2}-\d{2}$/.test(newDate)) {
          task.dueDate = newDate
          saveData()
        } else {
          alert('日期格式不正确，请使用 YYYY-MM-DD 格式')
        }
      }
    }
    
    const selectProject = (projectId) => {
      selectedProject.value = projectId
    }
    
    const createProject = () => {
      if (newProjectName.value.trim()) {
        const newProject = {
          id: Date.now().toString(),
          name: newProjectName.value.trim(),
          color: selectedProjectColor.value
        }
        projects.value.push(newProject)
        newProjectName.value = ''
        selectedProjectColor.value = '#9e9e9e'
        showAddProject.value = false
        saveData()
      }
    }
    
    const editProject = (project) => {
      editingProject.value = { ...project }
      showEditProject.value = true
    }
    
    const updateProject = () => {
      if (editingProject.value.name.trim()) {
        const index = projects.value.findIndex(p => p.id === editingProject.value.id)
        if (index !== -1) {
          projects.value[index] = { ...editingProject.value }
          showEditProject.value = false
          saveData()
        }
      }
    }
    
    const deleteProject = (projectId) => {
      if (confirm('确定要删除该项目吗？项目内的任务将移至收件箱。')) {
        // 将项目内的任务移至收件箱
        tasks.value.forEach(task => {
          if (task.projectId === projectId) {
            task.projectId = 'inbox'
          }
        })
        // 删除项目
        projects.value = projects.value.filter(p => p.id !== projectId)
        saveData()
      }
    }
    
    const addTask = () => {
      if (newTaskTitle.value.trim()) {
        const newTask = {
          id: Date.now().toString(),
          title: newTaskTitle.value.trim(),
          status: 'todo',
          priority: '3',
          dueDate: new Date().toISOString().split('T')[0],
          dueTime: '18:00',
          projectId: selectedProject.value
        }
        tasks.value.push(newTask)
        newTaskTitle.value = ''
        saveData()
      }
    }
    
    const editTask = (task) => {
      editingTask.value = { ...task }
      showEditTask.value = true
    }
    
    const updateTask = () => {
      if (editingTask.value.title.trim()) {
        const index = tasks.value.findIndex(t => t.id === editingTask.value.id)
        if (index !== -1) {
          tasks.value[index] = { ...editingTask.value }
          showEditTask.value = false
          saveData()
        }
      }
    }
    
    const deleteTask = (taskId) => {
      if (confirm('确定要删除该任务吗？')) {
        tasks.value = tasks.value.filter(t => t.id !== taskId)
        saveData()
      }
    }
    
    const toggleTaskStatus = (taskId) => {
      const task = tasks.value.find(t => t.id === taskId)
      if (task) {
        if (task.status === 'todo') {
          task.status = 'in-progress'
        } else if (task.status === 'in-progress') {
          task.status = 'completed'
        } else {
          task.status = 'todo'
        }
        saveData()
      }
    }
    
    const toggleCompletedTasks = () => {
      showCompleted.value = !showCompleted.value
    }
    
    const prevMonth = () => {
      const newDate = new Date(currentDate.value)
      newDate.setMonth(newDate.getMonth() - 1)
      currentDate.value = newDate
    }
    
    const nextMonth = () => {
      const newDate = new Date(currentDate.value)
      newDate.setMonth(newDate.getMonth() + 1)
      currentDate.value = newDate
    }
    
    const today = () => {
      currentDate.value = new Date()
      selectedDate.value = new Date().toISOString().split('T')[0]
    }
    
    const selectDate = (dateString) => {
      selectedDate.value = dateString
    }
    
    const backupData = () => {
      const data = {
        projects: projects.value,
        tasks: tasks.value,
        defaultProject: defaultProject.value
      }
      const dataStr = JSON.stringify(data, null, 2)
      const dataBlob = new Blob([dataStr], { type: 'application/json' })
      const url = URL.createObjectURL(dataBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = `todo-backup-${new Date().toISOString().split('T')[0]}.json`
      link.click()
      URL.revokeObjectURL(url)
    }
    
    const saveData = () => {
      const data = {
        projects: projects.value,
        tasks: tasks.value,
        defaultProject: defaultProject.value
      }
      localStorage.setItem('todo-app-data', JSON.stringify(data))
    }
    
    const loadData = () => {
      const savedData = localStorage.getItem('todo-app-data')
      if (savedData) {
        const data = JSON.parse(savedData)
        projects.value = data.projects || []
        tasks.value = data.tasks || []
        defaultProject.value = data.defaultProject || 'inbox'
      }
    }
    
    // 生命周期
    onMounted(() => {
      loadData()
    })
    
    // 监听数据变化，自动保存
    watch([projects, tasks, defaultProject], () => {
      saveData()
    }, { deep: true })
    
    return {
      activeView,
      selectedProject,
      showCompleted,
      showAddProject,
      showEditProject,
      showEditTask,
      showSettings,
      projects,
      newProjectName,
      selectedProjectColor,
      editingProject,
      defaultProject,
      tasks,
      newTaskTitle,
      editingTask,
      calendarView,
      currentDate,
      selectedDate,
      projectColors,
      currentYearMonth,
      selectedDateFormatted,
      calendarWeeks,
      getProjectName,
      getProjectColor,
      getProjectTaskCount,
      getFilteredTasks,
      getTasksByDate,
      getPriorityColor,
      isToday,
      isOverdue,
      formatDate,
      cyclePriority,
      editTaskDueDate,
      selectProject,
      createProject,
      editProject,
      updateProject,
      deleteProject,
      addTask,
      editTask,
      updateTask,
      deleteTask,
      toggleTaskStatus,
      toggleCompletedTasks,
      prevMonth,
      nextMonth,
      today,
      selectDate,
      backupData
    }
  }
}
</script>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.header {
  background-color: var(--color-white);
  border-bottom: 1px solid var(--color-gray);
  padding: var(--spacing-md);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header h1 {
  font-size: var(--font-size-lg);
  font-weight: bold;
  color: var(--color-black);
}

.header-actions {
  display: flex;
  gap: var(--spacing-sm);
}

.header-actions button.active {
  background-color: var(--color-gray-light);
  font-weight: bold;
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);
}

.sidebar-header h2 {
  font-size: var(--font-size-md);
  font-weight: bold;
}

.add-button {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: var(--color-gray-light);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-lg);
  font-weight: bold;
}

.project-list {
  margin-bottom: var(--spacing-md);
}

.project-item {
  display: flex;
  align-items: center;
  padding: var(--spacing-sm);
  border-radius: var(--border-radius-sm);
  cursor: pointer;
  transition: background-color 0.2s ease;
  margin-bottom: var(--spacing-xs);
}

.project-item:hover {
  background-color: var(--color-gray-light);
}

.project-item.active {
  background-color: var(--color-gray-light);
  font-weight: bold;
}

.project-color {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  margin-right: var(--spacing-sm);
}

.project-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project-count {
  font-size: var(--font-size-sm);
  color: var(--color-gray-dark);
  margin-right: var(--spacing-sm);
}

.project-actions {
  display: flex;
  gap: var(--spacing-xs);
  opacity: 0;
  transition: opacity 0.2s ease;
}

.project-item:hover .project-actions {
  opacity: 1;
}

.action-button {
  padding: 4px;
  font-size: var(--font-size-sm);
}

.tasks-view {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.tasks-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-md);
}

.tasks-header h2 {
  font-size: var(--font-size-lg);
  font-weight: bold;
}

.task-input-container {
  display: flex;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-md);
}

.task-input {
  flex: 1;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-gray);
  border-radius: var(--border-radius-sm);
  font-size: var(--font-size-md);
}

.add-task-button {
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: var(--project-color-2);
  color: var(--color-white);
  border-radius: var(--border-radius-sm);
  font-weight: bold;
}

.task-list {
  flex: 1;
  overflow-y: auto;
}

.task-section {
  margin-bottom: var(--spacing-lg);
}

.task-section h3 {
  font-size: var(--font-size-md);
  font-weight: bold;
  margin-bottom: var(--spacing-sm);
  color: var(--color-gray-dark);
}

.task-item {
  display: flex;
  align-items: center;
  background-color: var(--color-white);
  border-radius: var(--border-radius-sm);
  box-shadow: var(--shadow-sm);
  margin-bottom: var(--spacing-sm);
  overflow: hidden;
}

.task-item.priority-1 {
  border-left: 4px solid var(--priority-1);
}

.task-item.priority-2 {
  border-left: 4px solid var(--priority-2);
}

.task-item.priority-3 {
  border-left: 4px solid var(--priority-3);
}

.task-item.priority-4 {
  border-left: 4px solid var(--priority-4);
}

.task-item.priority-5 {
  border-left: 4px solid var(--priority-5);
}

.task-content {
  flex: 1;
  display: flex;
  align-items: center;
  padding: var(--spacing-sm);
}

.task-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xs);
}

.task-title {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.task-meta {
  display: flex;
  gap: var(--spacing-md);
  font-size: var(--font-size-sm);
  color: var(--color-gray-dark);
}

.task-priority-select {
  font-size: var(--font-size-sm);
  padding: 2px 6px;
  border: 1px solid var(--color-gray);
  border-radius: var(--border-radius-sm);
  background-color: var(--color-white);
  cursor: pointer;
}

.task-due-date-input {
  font-size: var(--font-size-sm);
  padding: 2px 6px;
  border: 1px solid var(--color-gray);
  border-radius: var(--border-radius-sm);
  background-color: var(--color-white);
  cursor: pointer;
}

.task-due-time-input {
  font-size: var(--font-size-sm);
  padding: 2px 6px;
  border: 1px solid var(--color-gray);
  border-radius: var(--border-radius-sm);
  background-color: var(--color-white);
  cursor: pointer;
}

.calendar-view {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.calendar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--spacing-md);
}

.calendar-header h2 {
  font-size: var(--font-size-lg);
  font-weight: bold;
}

.nav-button {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: var(--color-gray-light);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-lg);
  font-weight: bold;
}

.today-button {
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: var(--project-color-2);
  color: var(--color-white);
  border-radius: var(--border-radius-sm);
  font-weight: bold;
}

.calendar-container {
  flex: 1;
  margin-bottom: var(--spacing-md);
}

.month-view {
  width: 100%;
}

.day-view {
  width: 100%;
}

.calendar-view-toggle {
  display: flex;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-md);
}

.calendar-view-toggle button.active {
  background-color: var(--color-gray-light);
  font-weight: bold;
}

.selected-date-tasks {
  background-color: var(--color-white);
  border-radius: var(--border-radius-md);
  box-shadow: var(--shadow-sm);
  padding: var(--spacing-md);
}

.selected-date-tasks h3 {
  font-size: var(--font-size-md);
  font-weight: bold;
  margin-bottom: var(--spacing-sm);
}

.day-tasks {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.day-tasks-list {
  margin-top: var(--spacing-xs);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.day-task-item {
  padding: 2px 4px;
  font-size: 10px;
  background-color: var(--color-white);
  border-radius: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.day-task-title {
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.day-task-more {
  font-size: 9px;
  color: var(--color-gray-dark);
  padding: 2px 4px;
  text-align: center;
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: var(--color-white);
  border-radius: var(--border-radius-md);
  padding: var(--spacing-lg);
  width: 90%;
  max-width: 400px;
  box-shadow: var(--shadow-md);
}

.modal-content h3 {
  font-size: var(--font-size-lg);
  font-weight: bold;
  margin-bottom: var(--spacing-md);
}

.project-input {
  width: 100%;
  padding: var(--spacing-sm);
  border: 1px solid var(--color-gray);
  border-radius: var(--border-radius-sm);
  margin-bottom: var(--spacing-md);
}

.color-picker {
  margin-bottom: var(--spacing-md);
}

.color-picker span {
  display: block;
  margin-bottom: var(--spacing-sm);
  font-size: var(--font-size-sm);
  color: var(--color-gray-dark);
}

.color-options {
  display: flex;
  gap: var(--spacing-sm);
  flex-wrap: wrap;
}

.color-option {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.2s ease;
}

.color-option.active {
  border-color: var(--color-black);
  transform: scale(1.1);
}

.task-form-group {
  margin-bottom: var(--spacing-md);
}

.task-form-group label {
  display: block;
  margin-bottom: var(--spacing-xs);
  font-size: var(--font-size-sm);
  color: var(--color-gray-dark);
}

.task-select {
  width: 100%;
  padding: var(--spacing-sm);
  border: 1px solid var(--color-gray);
  border-radius: var(--border-radius-sm);
}

.settings-group {
  margin-bottom: var(--spacing-md);
}

.settings-group label {
  display: block;
  margin-bottom: var(--spacing-xs);
  font-size: var(--font-size-sm);
  color: var(--color-gray-dark);
}

.settings-select {
  width: 100%;
  padding: var(--spacing-sm);
  border: 1px solid var(--color-gray);
  border-radius: var(--border-radius-sm);
}

.backup-button {
  width: 100%;
  padding: var(--spacing-sm);
  background-color: var(--project-color-4);
  color: var(--color-white);
  border-radius: var(--border-radius-sm);
  font-weight: bold;
}

.modal-actions {
  display: flex;
  gap: var(--spacing-sm);
  justify-content: flex-end;
  margin-top: var(--spacing-lg);
}

.primary-button {
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: var(--project-color-2);
  color: var(--color-white);
  border-radius: var(--border-radius-sm);
  font-weight: bold;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--spacing-sm);
  }
  
  .header-actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .task-input-container {
    flex-direction: column;
  }
  
  .add-task-button {
    width: 100%;
  }
  
  .calendar-header {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--spacing-sm);
  }
  
  .calendar-header .nav-button {
    width: 24px;
    height: 24px;
    font-size: var(--font-size-md);
  }
  
  .today-button {
    padding: var(--spacing-xs) var(--spacing-sm);
    font-size: var(--font-size-sm);
  }
}
</style>