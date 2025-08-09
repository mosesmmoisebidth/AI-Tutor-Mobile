import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';

const {width} = Dimensions.get('window');

const TutorsScreen = ({navigation}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    {key: 'all', label: 'All', icon: 'apps'},
    {key: 'stem', label: 'STEM', icon: 'science'},
    {key: 'language', label: 'Language', icon: 'translate'},
    {key: 'arts', label: 'Arts', icon: 'palette'},
    {key: 'other', label: 'Other', icon: 'more-horiz'},
  ];

  const tutors = [
    {
      id: 'math',
      name: 'Mathematics Tutor',
      description: 'Expert in algebra, geometry, calculus, and statistics. Helps with problem-solving and concept understanding.',
      color: '#3B82F6',
      icon: 'calculate',
      category: 'stem',
      expertise: ['Algebra', 'Geometry', 'Calculus', 'Statistics'],
      personality: 'Patient & Methodical',
      rating: 4.9,
      sessions: 1250,
      specialties: ['Step-by-step solutions', 'Visual explanations', 'Practice problems'],
    },
    {
      id: 'science',
      name: 'Science Tutor',
      description: 'Covers physics, chemistry, biology, and earth science. Makes complex concepts easy to understand.',
      color: '#10B981',
      icon: 'science',
      category: 'stem',
      expertise: ['Physics', 'Chemistry', 'Biology', 'Earth Science'],
      personality: 'Curious & Explanatory',
      rating: 4.8,
      sessions: 980,
      specialties: ['Experiments', 'Real-world applications', 'Concept visualization'],
    },
    {
      id: 'english',
      name: 'English Tutor',
      description: 'Specializes in grammar, writing, literature, and reading comprehension. Improves communication skills.',
      color: '#8B5CF6',
      icon: 'book',
      category: 'language',
      expertise: ['Grammar', 'Writing', 'Literature', 'Reading'],
      personality: 'Encouraging & Detailed',
      rating: 4.9,
      sessions: 1100,
      specialties: ['Essay writing', 'Grammar correction', 'Literary analysis'],
    },
    {
      id: 'history',
      name: 'History Tutor',
      description: 'Explores world history, geography, and social studies. Connects past events to present day.',
      color: '#F59E0B',
      icon: 'history-edu',
      category: 'other',
      expertise: ['World History', 'Geography', 'Social Studies', 'Cultural Studies'],
      personality: 'Storytelling & Analytical',
      rating: 4.7,
      sessions: 750,
      specialties: ['Timeline analysis', 'Cultural context', 'Historical connections'],
    },
    {
      id: 'programming',
      name: 'Programming Tutor',
      description: 'Teaches coding fundamentals, algorithms, and various programming languages.',
      color: '#6366F1',
      icon: 'code',
      category: 'stem',
      expertise: ['Python', 'JavaScript', 'Algorithms', 'Data Structures'],
      personality: 'Logical & Practical',
      rating: 4.8,
      sessions: 890,
      specialties: ['Code debugging', 'Project guidance', 'Best practices'],
    },
    {
      id: 'languages',
      name: 'Foreign Language Tutor',
      description: 'Helps learn Spanish, French, German, and other languages through conversation and practice.',
      color: '#EC4899',
      icon: 'translate',
      category: 'language',
      expertise: ['Spanish', 'French', 'German', 'Mandarin'],
      personality: 'Interactive & Cultural',
      rating: 4.6,
      sessions: 620,
      specialties: ['Conversation practice', 'Cultural insights', 'Grammar drills'],
    },
    {
      id: 'art',
      name: 'Art & Design Tutor',
      description: 'Guides through visual arts, digital design, and creative expression techniques.',
      color: '#F97316',
      icon: 'palette',
      category: 'arts',
      expertise: ['Drawing', 'Digital Art', 'Design Theory', 'Art History'],
      personality: 'Creative & Inspiring',
      rating: 4.5,
      sessions: 450,
      specialties: ['Technique improvement', 'Portfolio development', 'Art critique'],
    },
    {
      id: 'music',
      name: 'Music Tutor',
      description: 'Teaches music theory, instrument techniques, and composition skills.',
      color: '#8B5CF6',
      icon: 'music-note',
      category: 'arts',
      expertise: ['Music Theory', 'Piano', 'Guitar', 'Composition'],
      personality: 'Rhythmic & Patient',
      rating: 4.7,
      sessions: 380,
      specialties: ['Music theory', 'Performance tips', 'Song composition'],
    },
    {
      id: 'motivation',
      name: 'Motivation Coach',
      description: 'Provides encouragement, study strategies, and helps maintain learning motivation.',
      color: '#EF4444',
      icon: 'psychology',
      category: 'other',
      expertise: ['Goal Setting', 'Study Strategies', 'Mindset', 'Time Management'],
      personality: 'Supportive & Energetic',
      rating: 4.9,
      sessions: 1400,
      specialties: ['Goal planning', 'Productivity tips', 'Stress management'],
    },
  ];

  const filteredTutors = tutors.filter(tutor => {
    const matchesSearch = tutor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tutor.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tutor.expertise.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || tutor.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const handleTutorPress = (tutor) => {
    navigation.navigate('Chat', {
      agentType: tutor.id,
      agentName: tutor.name,
      subject: tutor.expertise[0],
    });
  };

  const renderSearchBar = () => (
    <View style={styles.searchContainer}>
      <View style={styles.searchBar}>
        <Icon name="search" size={24} color="#9CA3AF" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search tutors by subject or expertise..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#9CA3AF"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearchQuery('')}
            style={styles.clearButton}
            activeOpacity={0.7}>
            <Icon name="close" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderCategories = () => (
    <View style={styles.categoriesSection}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesContainer}>
        {categories.map((category) => (
          <TouchableOpacity
            key={category.key}
            style={[
              styles.categoryButton,
              selectedCategory === category.key && styles.selectedCategory,
            ]}
            onPress={() => setSelectedCategory(category.key)}
            activeOpacity={0.7}>
            <Icon 
              name={category.icon} 
              size={20} 
              color={selectedCategory === category.key ? '#FFFFFF' : '#6366F1'} 
            />
            <Text style={[
              styles.categoryText,
              selectedCategory === category.key && styles.selectedCategoryText,
            ]}>
              {category.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderTutorCard = (tutor) => (
    <TouchableOpacity
      key={tutor.id}
      style={styles.tutorCard}
      onPress={() => handleTutorPress(tutor)}
      activeOpacity={0.7}>
      
      <LinearGradient
        colors={[tutor.color, tutor.color + '80']}
        style={styles.tutorHeader}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}>
        <View style={styles.tutorIconContainer}>
          <Icon name={tutor.icon} size={32} color="#FFFFFF" />
        </View>
        <View style={styles.tutorRating}>
          <Icon name="star" size={16} color="#FFFFFF" />
          <Text style={styles.ratingText}>{tutor.rating}</Text>
        </View>
      </LinearGradient>

      <View style={styles.tutorContent}>
        <Text style={styles.tutorName}>{tutor.name}</Text>
        <Text style={styles.tutorDescription} numberOfLines={2}>
          {tutor.description}
        </Text>

        <View style={styles.tutorStats}>
          <View style={styles.statItem}>
            <Icon name="psychology" size={16} color="#6B7280" />
            <Text style={styles.statText}>{tutor.personality}</Text>
          </View>
          
          <View style={styles.statItem}>
            <Icon name="people" size={16} color="#6B7280" />
            <Text style={styles.statText}>{tutor.sessions} sessions</Text>
          </View>
        </View>

        <View style={styles.expertiseSection}>
          <Text style={styles.expertiseTitle}>Expertise:</Text>
          <View style={styles.expertiseList}>
            {tutor.expertise.slice(0, 3).map((skill, index) => (
              <View key={index} style={styles.expertiseTag}>
                <Text style={styles.expertiseText}>{skill}</Text>
              </View>
            ))}
            {tutor.expertise.length > 3 && (
              <View style={styles.moreTag}>
                <Text style={styles.moreText}>+{tutor.expertise.length - 3}</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.specialtiesSection}>
          <Text style={styles.specialtiesTitle}>Specialties:</Text>
          {tutor.specialties.slice(0, 2).map((specialty, index) => (
            <View key={index} style={styles.specialtyItem}>
              <Icon name="check-circle" size={14} color="#10B981" />
              <Text style={styles.specialtyText}>{specialty}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.startButton, {backgroundColor: tutor.color}]}
          onPress={() => handleTutorPress(tutor)}
          activeOpacity={0.8}>
          <Text style={styles.startButtonText}>Start Learning</Text>
          <Icon name="arrow-forward" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderFeaturedTutor = () => {
    const featuredTutor = tutors.find(t => t.id === 'motivation');
    
    return (
      <View style={styles.featuredSection}>
        <Text style={styles.sectionTitle}>Featured Tutor</Text>
        <TouchableOpacity
          style={styles.featuredCard}
          onPress={() => handleTutorPress(featuredTutor)}
          activeOpacity={0.7}>
          
          <LinearGradient
            colors={['#6366F1', '#8B5CF6', '#EC4899']}
            style={styles.featuredGradient}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}>
            
            <View style={styles.featuredContent}>
              <View style={styles.featuredIcon}>
                <Icon name={featuredTutor.icon} size={40} color="#FFFFFF" />
              </View>
              
              <View style={styles.featuredInfo}>
                <Text style={styles.featuredName}>{featuredTutor.name}</Text>
                <Text style={styles.featuredDescription}>
                  Boost your motivation and achieve your learning goals!
                </Text>
                
                <View style={styles.featuredStats}>
                  <View style={styles.featuredStat}>
                    <Icon name="star" size={16} color="#FFFFFF" />
                    <Text style={styles.featuredStatText}>{featuredTutor.rating} rating</Text>
                  </View>
                  <View style={styles.featuredStat}>
                    <Icon name="people" size={16} color="#FFFFFF" />
                    <Text style={styles.featuredStatText}>{featuredTutor.sessions} sessions</Text>
                  </View>
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={styles.featuredButton}
              onPress={() => handleTutorPress(featuredTutor)}
              activeOpacity={0.8}>
              <Text style={styles.featuredButtonText}>Try Now</Text>
            </TouchableOpacity>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {renderSearchBar()}
      {renderCategories()}
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {selectedCategory === 'all' && renderFeaturedTutor()}
        
        <View style={styles.tutorsSection}>
          <Text style={styles.sectionTitle}>
            {selectedCategory === 'all' 
              ? `All Tutors (${filteredTutors.length})` 
              : `${categories.find(c => c.key === selectedCategory)?.label} Tutors (${filteredTutors.length})`
            }
          </Text>
          
          {filteredTutors.length > 0 ? (
            <View style={styles.tutorsGrid}>
              {filteredTutors.map(renderTutorCard)}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Icon name="search-off" size={64} color="#9CA3AF" />
              <Text style={styles.emptyTitle}>No tutors found</Text>
              <Text style={styles.emptyDescription}>
                Try adjusting your search or category filter
              </Text>
            </View>
          )}
        </View>
        
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
    marginLeft: 12,
  },
  clearButton: {
    padding: 4,
  },
  categoriesSection: {
    paddingVertical: 8,
  },
  categoriesContainer: {
    paddingHorizontal: 16,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  selectedCategory: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  categoryText: {
    fontSize: 14,
    color: '#6366F1',
    marginLeft: 8,
    fontWeight: '500',
  },
  selectedCategoryText: {
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  featuredSection: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  featuredCard: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  featuredGradient: {
    padding: 20,
  },
  featuredContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  featuredIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  featuredInfo: {
    flex: 1,
  },
  featuredName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  featuredDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 8,
    lineHeight: 20,
  },
  featuredStats: {
    flexDirection: 'row',
    gap: 16,
  },
  featuredStat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featuredStatText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    marginLeft: 4,
  },
  featuredButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  featuredButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  tutorsSection: {
    paddingHorizontal: 16,
  },
  tutorsGrid: {
    gap: 16,
  },
  tutorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 16,
  },
  tutorHeader: {
    height: 80,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  tutorIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tutorRating: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 4,
  },
  tutorContent: {
    padding: 20,
  },
  tutorName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  tutorDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 16,
  },
  tutorStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 6,
  },
  expertiseSection: {
    marginBottom: 16,
  },
  expertiseTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  expertiseList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  expertiseTag: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  expertiseText: {
    fontSize: 12,
    color: '#6366F1',
    fontWeight: '500',
  },
  moreTag: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  moreText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  specialtiesSection: {
    marginBottom: 20,
  },
  specialtiesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  specialtyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  specialtyText: {
    fontSize: 13,
    color: '#374151',
    marginLeft: 6,
  },
  startButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  startButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginRight: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  bottomSpacing: {
    height: 20,
  },
});

export default TutorsScreen;
